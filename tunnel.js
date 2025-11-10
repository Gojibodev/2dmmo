const localtunnel = require('localtunnel');
const fs = require('fs');

(async () => {
  try {
    const tunnel = await localtunnel({ port: 3000 });

    const message = `\n===========================================\n🌐 Public URL for 2D MMO Game:\n===========================================\n${tunnel.url}\n===========================================\n`;

    console.log(message);
    console.log('Tunnel is running. Press Ctrl+C to stop.\n');

    // Write URL to file
    fs.writeFileSync('tunnel-url.txt', tunnel.url);

    tunnel.on('close', () => {
      console.log('Tunnel closed');
    });

  } catch (err) {
    console.error('Error creating tunnel:', err);
    fs.writeFileSync('tunnel-url.txt', 'ERROR: ' + err.message);
  }
})();
