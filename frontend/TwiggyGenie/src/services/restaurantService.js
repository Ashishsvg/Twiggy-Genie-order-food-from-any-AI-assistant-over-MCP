import api from "./api";

export const getRestaurants = async () =>
{
    const response = await api.get( "/api/restaurants" );

    return response.data;
};

export const getRestaurantMenu = async ( restaurantId ) =>
{
    const response = await api.get(
        `/api/restaurants/${ restaurantId }/menu`
    );

    return response.data;
};