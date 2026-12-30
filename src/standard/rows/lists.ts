import type { OwnedList } from '../../schema';

let lists: OwnedList[] = [];

export const setRowLists = (all: OwnedList[]) => {
  lists = all;
};

export const rowLists = () => lists;
