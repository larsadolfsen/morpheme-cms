import { config } from '@site/config';

export const tracking = {
  hosts: [config.domain, `www.${config.domain}`],
};
