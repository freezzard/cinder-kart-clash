// Deterministic screenshot staging: each ?shot= mode parks the real race
// simulation in a named moment so the cover set shows grid, duel, final-lap
// turbo and the finish board, byte-identical on every capture.
import { SEG_LEN, MAX_SPEED } from './config.js';

export function stageKartShot(race, shotName) {
  const player = race.player;
  const trackLength = race.track.trackLength;
  const parkRivals = (baseProgress, gaps) => {
    race.rivals.forEach((rival, i) => {
      rival.progress = baseProgress + gaps[i];
      rival.z = ((rival.progress % trackLength) + trackLength) % trackLength;
      rival.speed = MAX_SPEED * 0.86;
      rival.spin = 0;
    });
  };
  if (shotName === 'start') {
    race.phase = 'countdown';
    race.countdown = 2.4;
    player.position = 0;
    player.progress = 0;
    player.speed = 0;
    player.x = 0;
    player.lap = 1;
    parkRivals(0, [900, 1400, 2400, 2900, 3900, 4400, 5400]);
    race.rivals.forEach((rival, i) => {
      rival.z = (i + 2) * SEG_LEN * 2.7;
      rival.progress = rival.z;
    });
    race.message = '';
    race.messageTime = 0;
    return true;
  }
  if (shotName === 'play') {
    race.phase = 'race';
    race.time = 74.2;
    player.position = SEG_LEN * 372;
    player.progress = trackLength + SEG_LEN * 372;
    player.speed = MAX_SPEED * 0.94;
    player.x = -0.28;
    player.lap = 2;
    player.item = 'rocket';
    player.boost = 0;
    parkRivals(player.progress,
      [4200, 7000, -3200, 10800, -8200, 15200, -13200]);
    race.message = 'ROCKET READY - SPACE!';
    race.messageTime = 2;
    return true;
  }
  if (shotName === 'boost') {
    race.phase = 'race';
    race.time = 128.6;
    player.position = SEG_LEN * 618;
    player.progress = trackLength * 2 + SEG_LEN * 618;
    player.speed = MAX_SPEED * 1.26;
    player.x = 0.22;
    player.lap = 3;
    player.item = 'boost';
    player.boost = 1.8;
    parkRivals(player.progress,
      [4600, -3600, 9200, -9000, 14000, -15000, 19600]);
    race.message = 'FINAL LAP - TURBO!';
    race.messageTime = 2;
    return true;
  }
  if (shotName === 'end') {
    race.phase = 'finish';
    race.time = 151.4;
    player.position = trackLength * 0.015;
    player.progress = trackLength * 3.01;
    player.speed = MAX_SPEED * 0.55;
    player.x = 0;
    player.lap = 3;
    player.item = 'none';
    player.finishedAt = 151.4;
    parkRivals(player.progress,
      [-3200, -6800, -11200, -15800, -21400, -27900, -34600]);
    race.rivals.forEach((rival, i) => {
      rival.finishedAt = i < 2 ? 153.1 + i * 2.4 : 0;
    });
    race.message = '';
    race.messageTime = 0;
    return true;
  }
  return false;
}
