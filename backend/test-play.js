const play = require('play-dl');
async function test() {
  try {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    const info = await play.video_info(url);
    const formats = info.format;
    console.log('Formats:', formats.slice(0, 2));
  } catch (err) {
    console.error('Error:', err.message);
  }
}
test();
