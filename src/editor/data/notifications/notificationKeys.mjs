export const notificationKey = (n) => `${n.at}-${n.text}`;

export const withoutKeys = (items, keys) => items.filter((n) => !keys.includes(notificationKey(n)));
