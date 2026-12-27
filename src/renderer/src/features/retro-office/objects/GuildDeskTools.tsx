import { Text } from '@react-three/drei';
import { GUILD_STATIONS } from '@shared/guildMission.mjs';
import type { GuildFamiliar } from '@shared/guildFamiliar';

export function GuildDeskTools({familiar, position, rotation, active}: {familiar:GuildFamiliar;position:[number,number,number];rotation:number;active:boolean}) {
  const station=GUILD_STATIONS[familiar];
  const screen=familiar==='Cinder'||familiar==='Argus';
  return <group position={position} rotation={[0,rotation,0]}>
    {screen ? <>
      <mesh position={[.08,.118,-.08]}><boxGeometry args={[.27,.16,.034]} /><meshStandardMaterial color="#28232e" /></mesh>
      <mesh position={[.08,.12,-.059]}><planeGeometry args={[.239,.13]} /><meshStandardMaterial color={station.color} emissive={station.color} emissiveIntensity={active?.35:.09} /></mesh>
      <mesh position={[.08,.022,-.08]}><boxGeometry args={[.12,.032,.1]} /><meshStandardMaterial color="#464051" /></mesh>
      <mesh position={[.08,.013,.075]}><boxGeometry args={[.19,.022,.078]} /><meshStandardMaterial color="#272532" /></mesh>
    </> : <>
      <mesh position={[.06,.015,-.038]} rotation={[0,.22,0]}><boxGeometry args={[.23,.032,.15]} /><meshStandardMaterial color={station.color} /></mesh>
      <mesh position={[.06,.036,-.036]} rotation={[0,.22,0]}><boxGeometry args={[.202,.014,.126]} /><meshStandardMaterial color="#f1e4c5" /></mesh>
      <mesh position={[-.102,.026,.075]} rotation={[0,-.3,0]}><boxGeometry args={[.018,.017,.12]} /><meshStandardMaterial color={station.color} /></mesh>
    </>}
    <Text position={[.105,.23,-.06]} fontSize={.043} color={station.color} anchorX="center" anchorY="middle" outlineWidth={.002} outlineColor="#1a1018" renderOrder={2}>{station.title}</Text>
  </group>;
}
