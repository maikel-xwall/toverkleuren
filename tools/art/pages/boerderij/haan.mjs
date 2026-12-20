// Haan: kraait (kop omhoog, snavel open, noten), staartveren wiebelen.
import { oog } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, ribbon } = h;
  a.part('figuur', [430, 620], () => {
    a.region('poot-links', ribbon(smooth([[390, 700], [385, 800], [345, 845]], false), 32, 28), { fill: '#ffa630' });
    a.region('poot-rechts', ribbon(smooth([[480, 700], [485, 800], [525, 845]], false), 32, 28), { fill: '#ffa630' });
    a.part('staart', [300, 540], () => {
      a.region('staartveer-1', smooth([[320, 560], [190, 520], [110, 420], [130, 330], [200, 430], [300, 480]]), { fill: '#3fb877' });
      a.region('staartveer-2', smooth([[310, 520], [220, 400], [215, 270], [270, 200], [285, 330], [340, 470]]), { fill: '#4f7fe0' });
      a.region('staartveer-3', smooth([[330, 500], [320, 360], [360, 250], [415, 230], [395, 350], [380, 480]]), { fill: '#8f5fd8' });
    });
    const body = ellipse(430, 590, 195, 150);
    a.region('lijf', body, { fill: '#e8743b' });
    a.region('borst', inter(body, ellipse(570, 650, 130, 150)), { fill: '#ffcf6b' });
    a.part('vleugel', [480, 560], () => a.region('vleugel', smooth([[500, 560], [430, 530], [330, 560], [290, 630], [380, 670], [480, 640]]), { fill: '#c9542a' }));
    a.part('kop', [520, 520], () => {
      a.region('kam', union(circle(560, 240, 40), circle(610, 222, 46), circle(660, 248, 38)), { fill: '#ff4040' });
      a.region('nek', ribbon(smooth([[545, 500], [560, 430], [595, 360]], false), 130, 140), { fill: '#f5a13a' });
      a.region('kop', circle(610, 335, 98), { fill: '#fff0d4' });
      a.region('lel', smooth([[660, 395], [695, 430], [685, 490], [650, 470], [640, 420]]), { fill: '#ff4040' });
      a.part('snavel-onder', [690, 362], () => a.region('snavel-onder', smooth([[688, 352], [760, 372], [690, 398]]), { fill: '#ffb830' }));
      a.region('snavel', smooth([[690, 300], [778, 338], [692, 368]]), { fill: '#ffd04a' });
      oog(a, 'oog', [625, 310], 34, [6, 3]);
      a.region('wang', circle(640, 380, 22), { fill: '#ff9fb5' });
    });
  });
}
