
import { useEffect, useState } from "react";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";

import CartItem from "./CartItem";

import
{
    getCart,
    removeFromCart,
    clearCart,
} from "../../services/cartService";

const extractCart = ( response ) =>
{
    return response?.cart ||
        response?.data?.cart ||
        response?.data ||
        response;
};

const extractItems = ( cart ) =>
{
    if ( Array.isArray( cart ) ) return cart;
    return Array.isArray( cart?.items ) ? cart.items : [];
};

const CartDrawer = ( { isOpen, onClose, onCheckout } ) =>
{
    const [ cart, setCart ] = useState( null );
    const [ items, setItems ] = useState( [] );
    const [ loading, setLoading ] = useState( false );
    const [ error, setError ] = useState( "" );
    const [ removingId, setRemovingId ] = useState( null );
    const [ clearing, setClearing ] = useState( false );

    const fetchCart = async () =>
    {
        try
        {
            setLoading( true );
            setError( "" );

            const response = await getCart();
            const cartData = extractCart( response );

            setCart( cartData );
            setItems( extractItems( cartData ) );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Unable to load your cart."
            );
        } finally
        {
            setLoading( false );
        }
    };

    useEffect( () =>
    {
        if ( isOpen )
        {
            fetchCart();
        }
    }, [ isOpen ] );

    const handleRemove = async ( dishId ) =>
    {
        if ( !dishId )
        {
            setError( "Couldn't identify this dish." );
            return;
        }

        try
        {
            setRemovingId( String( dishId ) );
            setError( "" );

            await removeFromCart( dishId );
            await fetchCart();
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Couldn't remove this dish."
            );
        } finally
        {
            setRemovingId( null );
        }
    };

    const handleClear = async () =>
    {
        try
        {
            setClearing( true );
            setError( "" );

            await clearCart();
            await fetchCart();
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Couldn't clear your cart."
            );
        } finally
        {
            setClearing( false );
        }
    };

    const subtotal = items.reduce( ( total, item ) =>
    {
        const dish =
            item.dishId && typeof item.dishId === "object"
                ? item.dishId
                : item.dish || item;

        const price = Number( dish.price ?? item.price ?? 0 );
        const quantity = Number( item.quantity || 1 );

        return total + price * quantity;
    }, 0 );

    if ( !isOpen ) return null;

    return (
        <div className="fixed inset-0 z-50">
            {/* Backdrop */ }
            <button
                onClick={ onClose }
                aria-label="Close cart"
                className="absolute inset-0 bg-[#382418]/30 backdrop-blur-sm"
            />

            {/* Drawer */ }
            <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-[#F2E8DA] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                {/* Header */ }
                <div className="flex items-center justify-between p-6 border-b border-[#382418]/10">
                    <div>
                        <p className="text-xs tracking-[0.18em] text-[#806F61]">
                            YOUR SELECTION
                        </p>

                        <h2 className="text-2xl font-semibold text-[#382418] mt-1">
                            Your cart
                        </h2>
                    </div>

                    <button
                        onClick={ onClose }
                        className="p-2 rounded-xl hover:bg-white/60 text-[#382418]"
                    >
                        <X size={ 20 } />
                    </button>
                </div>

                {/* Cart content */ }
                <div className="flex-1 overflow-y-auto px-6">
                    { loading ? (
                        <p className="text-sm text-[#806F61] py-8">
                            Loading your cart...
                        </p>
                    ) : items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-2xl bg-white/60 flex items-center justify-center">
                                <ShoppingBag size={ 27 } className="text-[#806F61]" />
                            </div>

                            <h3 className="text-lg font-semibold text-[#382418] mt-5">
                                Nothing here yet
                            </h3>

                            <p className="text-sm text-[#806F61] mt-2 max-w-[230px]">
                                Your next favourite meal is just a few clicks away.
                            </p>

                            <button
                                onClick={ onClose }
                                className="mt-6 text-sm font-medium text-[#382418] underline underline-offset-4"
                            >
                                Explore dishes
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between pt-6">
                                <p className="text-sm text-[#806F61]">
                                    { items.length } item(s)
                                </p>

                                <button
                                    onClick={ handleClear }
                                    disabled={ clearing }
                                    className="flex items-center gap-1.5 text-xs text-red-700 disabled:opacity-50"
                                >
                                    <Trash2 size={ 13 } />
                                    { clearing ? "Clearing..." : "Clear cart" }
                                </button>
                            </div>

                            { items.map( ( item ) =>
                            {
                                const dish =
                                    item.dishId &&
                                        typeof item.dishId === "object"
                                        ? item.dishId
                                        : item.dish || item;

                                const dishId =
                                    dish._id ||
                                    dish.id ||
                                    item.dishId?._id ||
                                    item.dishId ||
                                    item._id;

                                return (
                                    <CartItem
                                        key={ String( dishId ) }
                                        item={ item }
                                        onRemove={ handleRemove }
                                        removing={ removingId === String( dishId ) }
                                    />
                                );
                            } ) }
                        </>
                    ) }

                    { error && (
                        <p className="text-sm text-red-700 py-3">{ error }</p>
                    ) }
                </div>

                {/* Footer */ }
                { items.length > 0 && !loading && (
                    <div className="p-6 border-t border-[#382418]/10 bg-white/35">
                        <div className="flex justify-between items-center mb-5">
                            <span className="text-sm text-[#806F61]">
                                Subtotal
                            </span>

                            <span className="text-xl font-semibold text-[#382418]">
                                ₹{ subtotal }
                            </span>
                        </div>

                        <button
                            onClick={ onCheckout }
                            className="w-full flex items-center justify-center gap-2 bg-[#8EC5FF] text-[#382418] rounded-xl py-3.5 font-semibold text-sm hover:brightness-95 transition"
                        >
                            Continue to checkout
                            <ArrowRight size={ 17 } />
                        </button>

                        <p className="text-center text-xs text-[#806F61] mt-3">
                            Final amount will be confirmed at checkout.
                        </p>
                    </div>
                ) }
            </aside>
        </div>
    );
};

export default CartDrawer;
