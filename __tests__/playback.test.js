jest.mock('react-native', () => ({ Alert: { alert: jest.fn() } }));
jest.mock('react-native-track-player', () => ({
  __esModule: true,
  Capability: {},
  default: {
    getActiveTrack: jest.fn().mockRejectedValue({ code: 'player_not_initialized' }),
    setupPlayer: jest.fn().mockResolvedValue(),
    updateOptions: jest.fn().mockResolvedValue(),
    reset: jest.fn().mockResolvedValue(),
    add: jest.fn().mockResolvedValue(),
    play: jest.fn().mockResolvedValue(),
  },
}));
jest.mock('../assets/Apis/quraaApi', () => ({ getSwarByQare: jest.fn() }));

beforeEach(() => jest.resetModules());

test('concurrent callers wait for one native setup', async () => {
  const player = require('react-native-track-player').default;
  const { ensurePlayerReady } = require('../service/playerSession');
  let finishSetup;
  player.setupPlayer.mockImplementation(() => new Promise(resolve => { finishSetup = resolve; }));
  const first = ensurePlayerReady();
  const second = ensurePlayerReady();
  await Promise.resolve();
  expect(player.setupPlayer).toHaveBeenCalledTimes(1);
  expect(player.updateOptions).not.toHaveBeenCalled();
  finishSetup();
  await Promise.all([first, second]);
  expect(player.updateOptions).toHaveBeenCalledTimes(1);
});

test('failed initialization can be retried instead of reporting ready', async () => {
  const player = require('react-native-track-player').default;
  const { ensurePlayerReady } = require('../service/playerSession');
  player.setupPlayer.mockRejectedValueOnce(new Error('native failure'));
  await expect(ensurePlayerReady()).rejects.toThrow('native failure');
  await expect(ensurePlayerReady()).resolves.toBeUndefined();
  expect(player.setupPlayer).toHaveBeenCalledTimes(2);
});

test('a new selection replaces an in-flight queue mutation without mixing tracks', async () => {
  const player = require('react-native-track-player').default;
  const playTrack = require('../Components/playTrack').default;
  const { ensurePlayerReady } = require('../service/playerSession');
  await ensurePlayerReady();
  const queue = [];
  let finishFirstAdd;
  let started;
  const adding = new Promise(resolve => { started = resolve; });
  player.reset.mockImplementation(async () => { queue.length = 0; });
  player.add.mockImplementation(async tracks => {
    if (tracks[0].id === 1) {
      started();
      await new Promise(resolve => { finishFirstAdd = resolve; });
    }
    queue.push(...tracks);
  });
  const first = playTrack({ swaraId: 1, audioSrc: 'https://example.test/001.mp3' });
  await adding;
  const second = playTrack({ swaraId: 2, audioSrc: 'https://example.test/002.mp3' });
  finishFirstAdd();
  await Promise.all([first, second]);
  expect(queue.map(track => track.id)).toEqual([2]);
  expect(player.play).toHaveBeenCalledTimes(1);
});

test('relative surah URLs use the base URL and surah number, not database ID', () => {
  const { resolveSurahAudioUrl } = require('../service/surahPlayback');
  expect(resolveSurahAudioUrl({ id: 901, surahNumber: 2 }, { link: 'https://example.test/quran' }))
    .toBe('https://example.test/quran/002.mp3');
  expect(resolveSurahAudioUrl({ audioUrl: '003.mp3' }, { link: 'https://example.test/quran/' }))
    .toBe('https://example.test/quran/003.mp3');
});
