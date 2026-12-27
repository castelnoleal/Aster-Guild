import { Text } from '@react-three/drei';
import { GUILD_STATIONS } from '@shared/guildMission.mjs';
import type { GuildFamiliar } from '@shared/guildFamiliar';

export function GuildDeskTools({familiar, position, rotation, active}: {familiar:GuildFamiliar;position:[number,number,number];rotation:number;active:boolean}) {
  const station=GUILD_STATIONS[familiar];
  return <group position={position} rotation={[0,rotation,0]}>
    {familiar==='Cinder' ? <>
      <mesh position={[.08,.118,-.08]}><boxGeometry args={[.27,.16,.034]} /><meshStandardMaterial color="#28232e" /></mesh>
      <mesh position={[.08,.12,-.059]}><planeGeometry args={[.239,.13]} /><meshStandardMaterial color="#5b8986" emissive="#5b8986" emissiveIntensity={active?.35:.09} /></mesh>
      <mesh position={[.08,.022,-.08]}><boxGeometry args={[.12,.032,.1]} /><meshStandardMaterial color="#464051" /></mesh>
      <mesh position={[.08,.013,.075]}><boxGeometry args={[.19,.022,.078]} /><meshStandardMaterial color="#272532" /></mesh>
    </> : familiar==='Argus' ? <>
      <mesh position={[.04,.02,-.052]}><boxGeometry args={[.16,.033,.10]} /><meshStandardMaterial color="#3b435a" /></mesh>
      <mesh position={[.04,.083,-.052]}><boxGeometry args={[.028,.117,.03]} /><meshStandardMaterial color="#4f5e77" /></mesh>
      <mesh position={[.04,.152,-.052]}><boxGeometry args={[.18,.101,.069]} /><meshStandardMaterial color="#576b80" /></mesh>
      <mesh position={[.04,.152,-.012]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.037,.044,.029,14]} /><meshStandardMaterial color="#a9bfcc" /></mesh>
      <mesh position={[-.100,.017,.074]}><boxGeometry args={[.11,.023,.15]} /><meshStandardMaterial color="#7689a7" /></mesh>
    </> : <>
      <mesh position={[.06,.015,-.038]} rotation={[0,.22,0]}><boxGeometry args={[.23,.032,.15]} /><meshStandardMaterial color={station.color} /></mesh>
      <mesh position={[.06,.036,-.036]} rotation={[0,.22,0]}><boxGeometry args={[.202,.014,.126]} /><meshStandardMaterial color="#f1e4c5" /></mesh>
      <mesh position={[-.102,.026,.075]} rotation={[0,-.3,0]}><boxGeometry args={[.018,.017,.12]} /><meshStandardMaterial color={station.color} /></mesh>
      {familiar==='Orison' && [0,1,2].map(i=><mesh key={i} position={[-.18,.015+i*.022,-.092]} rotation={[0,i*.12,0]}><boxGeometry args={[.145,.022,.096]} /><meshStandardMaterial color={['#7096ad','#b9a67e','#ded4a8'][i]} /></mesh>)}
      {familiar==='Mirren' && [0,1,2].map(i=><mesh key={i} position={[-.14+i*.081,.024,-.118]} rotation={[-.15,0,0]}><boxGeometry args={[.061,.049,.016]} /><meshStandardMaterial color={['#cbeaab','#e9cfaa','#9acbb9'][i]} /></mesh>)}
      {familiar==='Vesper' && <mesh position={[.18,.032,.081]}><cylinderGeometry args={[.027,.036,.047,12]} /><meshStandardMaterial color="#8f526f" /></mesh>}
      {familiar==='Lyra' && <mesh position={[.167,.020,-.105]} rotation={[0,-.31,0]}><boxGeometry args={[.11,.019,.15]} /><meshStandardMaterial color="#be92aa" /></mesh>}
    </>}
    <Text position={[.105,.23,-.06]} fontSize={.043} color={station.color} anchorX="center" anchorY="middle" outlineWidth={.002} outlineColor="#1a1018" renderOrder={2}>{station.title}</Text>
  </group>;
}
