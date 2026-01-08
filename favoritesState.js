let favorites = [];

export const addFavorite = (item) => {
  if (!favorites.find((fav) => fav.id === item.id)) {
    favorites = [...favorites, item];
  }
};

export const getFavorites = () => {
  return favorites;
};

export const removeFavorite = (id) => {
  favorites = favorites.filter((fav) => fav.id !== id);
};