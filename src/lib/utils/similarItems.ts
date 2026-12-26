// other items that share at least one tag with the current item
const similarItems = (currentItem: any, allItems: any[]) =>
  allItems.filter(
    (item) =>
      item.id !== currentItem.id &&
      item.data.tags.some((tag: string) => currentItem.data.tags.includes(tag)),
  );

export default similarItems;
