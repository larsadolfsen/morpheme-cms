import { animate, inView } from 'motion';
import { motionReduced, motionSpring } from '@morphemecms/cms/lib/motion';

const reduce = motionReduced();
const spring = motionSpring('spatial', 'slow');

document.documentElement.dataset.motion = 'ready';
const reveals = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter((el) => el.style.opacity !== '1');

if (reduce) {
  reveals.forEach((el) => (el.style.opacity = '1'));
} else {
  reveals.forEach((el) => {
    inView(
      el,
      () => {
        animate(el, { opacity: [0, 1], y: [32, 0] }, spring);
      },
      { margin: '0px 0px -10% 0px' },
    );
  });
}
