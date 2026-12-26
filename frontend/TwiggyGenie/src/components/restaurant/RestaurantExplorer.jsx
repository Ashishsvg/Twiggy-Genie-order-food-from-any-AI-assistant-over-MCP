import { useEffect, useState } from "react";
import { ArrowLeft, Search, UtensilsCrossed } from "lucide-react";

import RestaurantCard from "./RestaurantCard";
import MenuCard from "./MenuCard";

import
{
    getRestaurants,
    getRestaurantMenu,
} from "../../services/restaurantService";

import { addToCart } from "../../services/cartService";

const getArray = ( data, keys = [] ) =>
{
    if ( Array.isArray( data ) ) return data;

    for ( const key of keys )
    {
        if ( Array.isArray( data?.[ key ] ) ) return data[ key ];
    }

    return [];
};

const RestaurantExplorer = () =>
{
    const [ restaurants, setRestaurants ] = useState( [] );
    const [ selectedRestaurant, setSelectedRestaurant ] = useState( null );
    const [ menu, setMenu ] = useState( [] );

    const [ search, setSearch ] = useState( "" );
    const [ loading, setLoading ] = useState( true );
    const [ menuLoading, setMenuLoading ] = useState( false );
    const [ addingDishId, setAddingDishId ] = useState( null );
    const [ error, setError ] = useState( "" );
    const [ notice, setNotice ] = useState( "" );

    useEffect( () =>
    {
        const fetchRestaurants = async () =>
        {
            try
            {
                setLoading( true );

                const data = await getRestaurants();

                setRestaurants(
                    getArray( data, [ "restaurants", "data" ] )
                );
            } catch ( err )
            {
                setError(
                    err.response?.data?.message ||
                    "Couldn't load restaurants."
                );
            } finally
            {
                setLoading( false );
            }
        };

        fetchRestaurants();
    }, [] );

    const openMenu = async ( restaurant ) =>
    {
        try
        {
            setSelectedRestaurant( restaurant );
            setMenu( [] );
            setError( "" );
            setMenuLoading( true );

            const restaurantId = restaurant._id || restaurant.id;

            const data = await getRestaurantMenu( restaurantId );

            setMenu( getArray( data, [ "menu", "dishes", "data" ] ) );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Couldn't load this restaurant's menu."
            );
        } finally
        {
            setMenuLoading( false );
        }
    };

    const handleAddToCart = async ( dish ) =>
    {
        try
        {
            setAddingDishId( dish._id || dish.id );
            setError( "" );
            setNotice( "" );

            await addToCart( {
                dishId: dish._id || dish.id,
                quantity: 1,
            } );

            setNotice( `${ dish.name } added to your cart.` );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Couldn't add this dish to your cart."
            );
        } finally
        {
            setAddingDishId( null );
        }
    };

    const filteredRestaurants = restaurants.filter( ( restaurant ) =>
        `${ restaurant.name } ${ restaurant.cuisine } ${ restaurant.city }`
            .toLowerCase()
            .includes( search.toLowerCase() )
    );

    if ( selectedRestaurant )
    {
        return (
            <div className="flex-1 overflow-y-auto p-6 md:p-10">
                <div className="max-w-5xl mx-auto">
                    <button
                        onClick={ () =>
                        {
                            setSelectedRestaurant( null );
                            setMenu( [] );
                            setError( "" );
                            setNotice( "" );
                        } }
                        className="flex items-center gap-2 text-sm text-[#806F61] hover:text-[#382418] mb-7"
                    >
                        <ArrowLeft size={ 17 } />
                        Back to restaurants
                    </button>

                    <h1 className="font-semibold text-2xl text-[#382418]">
                        { selectedRestaurant.name }
                    </h1>

                    <p className="text-sm text-[#806F61] mt-2">
                        { selectedRestaurant.cuisine } · { selectedRestaurant.city }
                    </p>

                    <div className="mt-8 mb-5">
                        <h2 className="text-lg font-semibold text-[#382418]">
                            Explore the menu
                        </h2>
                        <p className="text-sm text-[#806F61] mt-1">
                            Choose something delicious.
                        </p>
                    </div>

                    { menuLoading ? (
                        <p className="text-sm text-[#806F61]">
                            Loading menu...
                        </p>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            { menu.map( ( dish ) => (
                                <MenuCard
                                    key={ dish._id || dish.id }
                                    dish={ dish }
                                    onAdd={ handleAddToCart }
                                />
                            ) ) }
                        </div>
                    ) }

                    { menu.length === 0 && !menuLoading && !error && (
                        <p className="text-sm text-[#806F61]">
                            No dishes found.
                        </p>
                    ) }

                    { error && (
                        <p className="mt-4 text-sm text-red-700">{ error }</p>
                    ) }

                    { notice && (
                        <p className="mt-4 text-sm text-green-800">{ notice }</p>
                    ) }
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <p className="text-sm text-[#806F61] mb-2">
                        DISCOVER SOMETHING GOOD
                    </p>

                    <h1 className="text-3xl font-semibold text-[#382418]">
                        Find your next favourite.
                    </h1>

                    <p className="text-sm text-[#806F61] mt-2">
                        Explore restaurants and discover their menus.
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white/60 backdrop-blur-xl border border-[#382418]/10 rounded-2xl px-4 py-3 mb-8">
                    <Search size={ 19 } className="text-[#806F61]" />

                    <input
                        value={ search }
                        onChange={ ( e ) => setSearch( e.target.value ) }
                        placeholder="Search restaurants or cuisines..."
                        className="bg-transparent outline-none flex-1 text-sm text-[#382418] placeholder:text-[#806F61]"
                    />
                </div>

                { loading ? (
                    <p className="text-sm text-[#806F61]">
                        Finding restaurants...
                    </p>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        { filteredRestaurants.map( ( restaurant ) => (
                            <RestaurantCard
                                key={ restaurant._id || restaurant.id }
                                restaurant={ restaurant }
                                onClick={ openMenu }
                            />
                        ) ) }
                    </div>
                ) }

                { !loading && filteredRestaurants.length === 0 && (
                    <div className="text-center py-16">
                        <UtensilsCrossed
                            size={ 30 }
                            className="mx-auto text-[#806F61]"
                        />
                        <p className="mt-4 text-[#382418] font-medium">
                            No restaurants found
                        </p>
                        <p className="text-sm text-[#806F61] mt-1">
                            Try another restaurant or cuisine.
                        </p>
                    </div>
                ) }

                { error && (
                    <p className="mt-5 text-sm text-red-700">{ error }</p>
                ) }
            </div>
        </div>
    );
};

export default RestaurantExplorer;