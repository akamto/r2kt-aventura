export function createMinimap(canvas, points) {
  const ctx = canvas.getContext('2d');
  const center = canvas.width / 2;
  const range = Math.max(...Object.values(points).map(p => Math.hypot(p.x, p.z)));
  const scale = center * 0.66 / range;
  const mapX = p => center + p.x * scale;
  const mapY = p => center + p.z * scale;
  const terrain = { plaza: '#e9adc1', garden: '#a6d9af', bridge: '#c4b8e4', clearing: '#d3df98', lookout: '#afc9ec' };

  return function draw(player, goals) {
    ctx.fillStyle = '#283a52';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#dcc39d';
    for (const [id, point] of Object.entries(points)) {
      if (id === 'plaza') continue;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(mapX(point), mapY(point));
      ctx.stroke();
    }
    for (const [id, point] of Object.entries(points)) {
      ctx.fillStyle = terrain[id];
      ctx.beginPath();
      ctx.arc(mapX(point), mapY(point), id === 'plaza' ? 23 : 19, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const goal of goals) {
      ctx.save();
      ctx.translate(mapX(goal), mapY(goal));
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffe39e';
      ctx.strokeStyle = '#352739';
      ctx.lineWidth = 3;
      ctx.fillRect(-6, -6, 12, 12);
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(mapX(player.position), mapY(player.position));
    ctx.rotate(Math.PI - player.rotation.y);
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-9, 8);
    ctx.closePath();
    ctx.fillStyle = '#fff9f3';
    ctx.strokeStyle = '#352739';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#fff7eb';
    ctx.font = '700 17px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('N', center, 23);
  };
}
