import { readFileSync, statSync } from 'node:fs';
import type { HiveManager, HiveTask } from './hive';
import type { GuildActions } from './guildMobile';
import { guildFamiliarFor } from '../shared/guildFamiliar';

export function guildFloorActions(hive: HiveManager, root: string, paused: () => boolean): GuildActions {
  const requireFloor = () => {
    if (hive.root() !== root || paused()) throw new Error('Guild floor changed');
  };
  const guildTasks = () => {
    requireFloor();
    return ((hive.tasks() as { tasks?: HiveTask[] }).tasks ?? [])
      .filter(t => /^aster-guild-[a-f0-9]{32}$/.test(t.id));
  };
  const snapshots = (id: string) => {
    if (!guildTasks().some(t => t.id === id)) return [];
    return hive.deliveries().filter(d => d.files.some(f => /\.(diff|patch)$/i.test(f.name) && f.size > 0 && f.size <= 131072) && d.subject.startsWith('[' + id + ']'));
  };
  return {
    snapshot() {
      const list = guildTasks();
      const { agents, godId } = hive.registry();
      const desks = Object.values(agents).flatMap(a => {
        const role = guildFamiliarFor(a.name, a.id === godId);
        return role ? [{ id: a.id, role, status: a.status }] : [];
      });
      return { version: 1, desks, tasks: list.slice(-12).reverse().map(t => ({
        id: t.id.slice('aster-guild-'.length), title: t.title, status: t.status,
        deliveries: snapshots(t.id).slice(0, 5).map(d => ({ id: d.id, status: d.status, files: d.files }))
      })) };
    },
    submit(id, brief) {
      const key = 'aster-guild-' + id;
      const existing = guildTasks();
      if (existing.some(t => t.id === key)) return { ok: true };
      if (existing.some(t => t.status !== 'done' || !snapshots(t.id).some(d => d.status === 'approved'))) return { error: 'Finish the active Guild task first.' };
      const reg = hive.registry();
      const manager = reg.godId ? reg.agents[reg.godId] : undefined;
      const cinder = Object.values(reg.agents).find(a => a.name.toLowerCase() === 'cinder' && a.status !== 'gone' && !a.onHold);
      if (!manager || manager.status === 'gone' || !cinder) return { error: 'Start the floor manager and one Cinder agent on desktop first.' };
      const title = brief.split('\n')[0].slice(0, 80);
      if (!hive.addTask({ id: key, title, description: brief, status: 'todo', dependsOn: [],
        priority: 1, createdAt: new Date().toISOString() })) return { error: 'Could not add the task.' };
      try {
        hive.send({ to: 'god', act: 'request', subject: '[Aster Guild] ' + title,
          body: 'Aster Guild mobile task ' + key + '. Assign this to existing agent Cinder only. Do not run additional agents, change other projects, publish, or push. Update this task card as work progresses; if blocked mark it blocked and explain on desktop. Require an actual reviewed source-patch delivery. Tell Cinder to put [' + key + '] at the start of the delivery subject and attach the patch as a .diff or .patch file. Mark done only once the snapshot is approved.\n\nApproved brief:\n' + brief,
          requires_reply: false }, 'human');
      } catch {
        hive.patchTask(key, { status: 'blocked', result: 'Could not reach the floor manager. Review the desktop task.' });
        return { ok: true, blocked: true };
      }
      return { ok: true };
    },
    delivery(id, delivery, file) {
      const snap = snapshots('aster-guild-' + id).find(d => d.id === delivery);
      if (!snap?.files.some(f => f.name === file && f.size <= 131072) ||
          !/\.(patch|diff|txt|md)$/i.test(file)) return { error: 'Preview is limited to small text and patches.' };
      const path = hive.deliveryFilePath(delivery, file);
      if (!path || statSync(path).size > 131072) return { error: 'Snapshot unavailable.' };
      return { text: readFileSync(path, 'utf8') };
    },
    review(id, delivery, status, feedback) {
      const deliveries = snapshots('aster-guild-' + id);
      const snap = deliveries.find(d => d.id === delivery);
      if (!snap) return { error: 'Delivery not found.' };
      // Replaying the same decision never sends a second revision notice.
      if (snap.status === status && (status === 'approved' || snap.feedback === feedback)) return { ok: true };
      if (deliveries[0]?.id !== delivery) return { error: 'A newer snapshot is available. Refresh before reviewing.' };
      if (deliveries.some(d => d.status === 'approved')) return { error: 'This mission already has an approved snapshot.' };
      if (snap.status === 'changes') return { error: 'Wait for a replacement snapshot before reviewing again.' };
      const updated = hive.setDeliveryStatus(delivery, status, feedback || undefined);
      if (!updated) return { error: 'Could not save review.' };
      hive.send({
        to: snap.from, act: status === 'approved' ? 'inform' : 'request',
        conversation: snap.conversation, in_reply_to: snap.id,
        subject: status === 'approved' ? 'Aster Guild: snapshot approved' : 'Aster Guild: changes requested',
        body: status === 'approved' ? 'The human approved the snapshot. No further work needed.' :
          feedback + '\nDeliver a new snapshot with the same task prefix: [aster-guild-' + id + ']',
        requires_reply: false
      }, 'human');
      if (status === 'approved') {
        hive.patchTask('aster-guild-' + id, { status: 'done' });
      } else {
        hive.patchTask('aster-guild-' + id, { status: 'doing' });
      }
      return { ok: true };
    }
  };
}
