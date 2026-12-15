import type { OwnedList } from '../../schema';

let lists: OwnedList[] = [];

export const setRowLists = (all: OwnedList[]) => {
  lists = all.filter((c) => !!c.asRows);
};

export const rowLists = () => lists;
