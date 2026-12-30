// 로아 API 키를 서버에만 두고 대신 호출한다. Vercel 환경변수: LOSTARK_API_KEY
const BASE = 'https://developer-lostark.game.onstove.com';
const PATHS = {
  armory: n => `/armories/characters/${n}?filters=profiles%2Bequipment%2Bengravings%2Bgems%2Bark-passive%2Barkpassive`,
  arkgrid: n => `/armories/characters/${n}/arkgrid`,
  gems: n => `/armories/characters/${n}/gems`,
  profiles: n => `/armories/characters/${n}/profiles`,
  siblings: n => `/characters/${n}/siblings`,
};
module.exports = async (req, res) => {
  const { type, name } = req.query;
  if (!Object.prototype.hasOwnProperty.call(PATHS, type) || !name || String(name).length > 30)
    return res.status(400).json({ error: 'bad request' });
  if (!process.env.LOSTARK_API_KEY) return res.status(500).json({ error: 'no api key' });
  try {
    const r = await fetch(BASE + PATHS[type](encodeURIComponent(name)), {
      headers: { accept: 'application/json', authorization: 'bearer ' + process.env.LOSTARK_API_KEY },
    });
    const body = await r.text();
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'upstream failed' });
  }
};
