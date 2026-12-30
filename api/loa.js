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
  // 붙여넣을 때 섞인 따옴표, bearer, 띄어쓰기, 줄바꿈을 제거한다
  const raw = process.env.LOSTARK_API_KEY || '';
  const key = raw.replace(/["'`\s\u200B-\u200D\uFEFF]/g, '').replace(/^bearer/i, '');
  // 키 내용은 보여주지 않고 모양만 알려준다
  if (type === 'check')
    return res.status(200).json({
      saved: raw.length > 0, length: key.length, dots: key.split('.').length - 1,
      startsWithEyJ: key.startsWith('eyJ'), cleaned: raw !== key,
    });
  if (!Object.prototype.hasOwnProperty.call(PATHS, type) || !name || String(name).length > 30)
    return res.status(400).json({ error: 'bad request' });
  if (!key) return res.status(500).json({ error: 'no api key' });
  try {
    const r = await fetch(BASE + PATHS[type](encodeURIComponent(name)), {
      headers: { accept: 'application/json', authorization: 'bearer ' + key },
    });
    const body = await r.text();
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'upstream failed' });
  }
};
