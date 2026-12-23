import { useSyncExternalStore } from 'react';
import { createFlag } from './openFlag.mjs';

const flag = createFlag();

export const openNotifications = () => flag.set(true);
export const closeNotifications = () => flag.set(false);

export const useNotificationsOpen = () => useSyncExternalStore(flag.subscribe, flag.get, () => false);
