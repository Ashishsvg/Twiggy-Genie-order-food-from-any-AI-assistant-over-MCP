
import { useEffect, useState } from "react";
import
{
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Clock3,
    MapPin,
    ShieldCheck,
    Utensils,
} from "lucide-react";

import { previewOrder, placeOrder } from "../../services/orderService";

const money = ( value ) => `₹${ Number( value || 0 ).toFixed( 2 ) }`;

export default function CheckoutPage ( { onBack, onOrderPlaced, onNavigateToOrders } )
{
    const [ preview, setPreview ] = useState( null );
    const [ confirmationId, setConfirmationId ] = useState( null );
    const [ order, setOrder ] = useState( null );

    const [ loading, setLoading ] = useState( true );
    const [ placing, setPlacing ] = useState( false );
    const [ error, setError ] = useState( "" );

    const loadPreview = async () =>
    {
        try
        {
            setLoading( true );
            setError( "" );
            setPreview( null );
            setConfirmationId( null );

            const response = await previewOrder();

            if ( !response.success || !response.preview || !response.confirmationId )
            {
                throw new Error( response.message || "Invalid order preview received." );
            }

            setPreview( response.preview );
            setConfirmationId( response.confirmationId );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to generate your order preview."
            );
        } finally
        {
            setLoading( false );
        }
    };

    useEffect( () =>
    {
        loadPreview();
    }, [] );

    const handlePlaceOrder = async () =>
    {
        if ( !confirmationId || placing ) return;

        try
        {
            setPlacing( true );
            setError( "" );

            const response = await placeOrder( confirmationId );

            if ( !response.success )
            {
                throw new Error( response.message || "Order could not be placed." );
            }

            setOrder( response.data );
            setConfirmationId( null );

            onOrderPlaced?.( response.data );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to place your order."
            );
        } finally
        {
            setPlacing( false );
        }
    };

    // Loading state
    if ( loading )
    {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-12 h-12 rounded-2xl bg-white/60 flex items-center justify-center mb-4">
                    <Utensils className="text-[#382418] animate-pulse" />
                </div>

                <h2 className="text-lg font-semibold text-[#382418]">
                    Preparing your order
                </h2>

                <p className="text-sm text-[#806F61] mt-2">
                    Checking availability, prices and delivery details...
                </p>
            </div>
        );
    }

    // Successful order state
    if ( order )
    {
        const orderId = order._id || order.id;

        return (
            <div className="flex-1 overflow-y-auto p-6 md:p-10">
                <div className="max-w-xl mx-auto text-center py-12">
                    <div className="w-20 h-20 rounded-3xl bg-[#DDEBD8] flex items-center justify-center mx-auto">
                        <CheckCircle2 size={ 38 } className="text-green-800" />
                    </div>

                    <p className="text-xs tracking-[0.2em] text-[#806F61] mt-8">
                        ORDER CONFIRMED
                    </p>

                    <h1 className="text-3xl font-semibold text-[#382418] mt-3">
                        It's happening!
                    </h1>

                    <p className="text-sm text-[#806F61] mt-3">
                        Your order has been successfully placed.
                    </p>

                    { orderId && (
                        <div className="mt-7 p-5 rounded-2xl bg-white/55 border border-[#382418]/10">
                            <p className="text-xs text-[#806F61]">
                                ORDER ID
                            </p>
                            <p className="font-semibold text-[#382418] mt-2 break-all">
                                { orderId }
                            </p>
                        </div>
                    ) }

                    <button
                        onClick={ () => onNavigateToOrders?.() }
                        className="mt-8 bg-[#382418] text-[#F2E8DA] rounded-xl px-6 py-3 text-sm font-medium"
                    >
                        View order details
                    </button>

                    <button
                        onClick={ onBack }
                        className="block mx-auto mt-4 text-sm text-[#806F61] hover:text-[#382418]"
                    >
                        Back to Twiggy
                    </button>
                </div>
            </div>
        );
    }

    // Preview failed
    if ( !preview )
    {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <h2 className="text-xl font-semibold text-[#382418]">
                    Couldn't prepare your checkout
                </h2>

                <p className="text-sm text-red-700 mt-3">{ error }</p>

                <button
                    onClick={ loadPreview }
                    className="mt-6 bg-[#382418] text-[#F2E8DA] px-6 py-3 rounded-xl text-sm"
                >
                    Try again
                </button>

                <button
                    onClick={ onBack }
                    className="mt-4 text-sm text-[#806F61]"
                >
                    Go back
                </button>
            </div>
        );
    }

    const items = preview.items || [];

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-4xl mx-auto">

                <button
                    onClick={ onBack }
                    className="flex items-center gap-2 text-sm text-[#806F61] hover:text-[#382418] mb-8"
                >
                    <ArrowLeft size={ 17 } />
                    Back to cart
                </button>

                <div className="mb-9">
                    <p className="text-xs tracking-[0.2em] text-[#806F61]">
                        ALMOST THERE
                    </p>

                    <h1 className="text-3xl font-semibold text-[#382418] mt-2">
                        Review your order.
                    </h1>

                    <p className="text-sm text-[#806F61] mt-2">
                        Check everything before confirming.
                    </p>
                </div>

                <div className="grid lg:grid-cols-[1fr_340px] gap-6">

                    {/* Order details */ }
                    <div className="space-y-5">

                        <section className="bg-white/55 backdrop-blur-xl border border-[#382418]/10 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-10 h-10 rounded-xl bg-[#F2E8DA] flex items-center justify-center">
                                    <MapPin size={ 18 } className="text-[#382418]" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-[#382418]">
                                        Restaurant
                                    </h2>

                                    <p className="text-sm text-[#806F61]">
                                        { typeof preview.restaurant === "object"
                                            ? preview.restaurant.name
                                            : preview.restaurant || "Your selected restaurant" }
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-[#382418]/10 pt-5">
                                <h3 className="font-semibold text-[#382418] mb-3">
                                    Your dishes
                                </h3>

                                <div className="space-y-4">
                                    { items.map( ( item, index ) => (
                                        <div
                                            key={ item.dishId || index }
                                            className="flex justify-between gap-4"
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-[#382418]">
                                                    { item.name }
                                                </p>

                                                <p className="text-xs text-[#806F61] mt-1">
                                                    { money( item.price ) } × { item.quantity }
                                                </p>
                                            </div>

                                            <p className="text-sm font-semibold text-[#382418]">
                                                { money( item.subtotal ) }
                                            </p>
                                        </div>
                                    ) ) }
                                </div>
                            </div>
                        </section>

                        <section className="bg-white/55 backdrop-blur-xl border border-[#382418]/10 rounded-2xl p-6">
                            <div className="flex items-center gap-3">
                                <Clock3 size={ 19 } className="text-[#806F61]" />

                                <div>
                                    <h3 className="font-semibold text-[#382418]">
                                        Estimated delivery
                                    </h3>

                                    <p className="text-sm text-[#806F61] mt-1">
                                        Approximately { preview.estimatedDeliveryMinutes } minutes
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Price summary */ }
                    <aside className="bg-white/65 backdrop-blur-xl border border-[#382418]/10 rounded-2xl p-6 h-fit">
                        <h2 className="text-lg font-semibold text-[#382418]">
                            Bill summary
                        </h2>

                        <div className="space-y-4 mt-6 text-sm">
                            <div className="flex justify-between text-[#806F61]">
                                <span>Subtotal</span>
                                <span>{ money( preview.subtotal ) }</span>
                            </div>

                            <div className="flex justify-between text-[#806F61]">
                                <span>Delivery fee</span>
                                <span>{ money( preview.deliveryFee ) }</span>
                            </div>

                            <div className="flex justify-between text-[#806F61]">
                                <span>Tax</span>
                                <span>{ money( preview.tax ) }</span>
                            </div>
                        </div>

                        <div className="border-t border-[#382418]/10 mt-6 pt-5 flex justify-between items-center">
                            <span className="font-semibold text-[#382418]">
                                Total
                            </span>

                            <span className="text-2xl font-semibold text-[#382418]">
                                { money( preview.total ) }
                            </span>
                        </div>

                        <div className="mt-6 bg-[#F2E8DA] rounded-xl p-3 flex gap-2">
                            <ShieldCheck size={ 17 } className="text-[#382418] shrink-0" />

                            <p className="text-xs text-[#806F61] leading-5">
                                Your order will only be placed after you confirm below.
                            </p>
                        </div>

                        { error && (
                            <p className="text-sm text-red-700 mt-4">
                                { error }
                            </p>
                        ) }

                        <button
                            onClick={ handlePlaceOrder }
                            disabled={ placing || !confirmationId }
                            className="w-full mt-6 flex items-center justify-center gap-2 bg-[#8EC5FF] text-[#382418] rounded-xl py-3.5 font-semibold text-sm hover:brightness-95 transition disabled:opacity-50"
                        >
                            { placing ? "Placing order..." : "Confirm and place order" }
                            { !placing && <ArrowRight size={ 17 } /> }
                        </button>

                        <p className="text-center text-xs text-[#806F61] mt-3">
                            By confirming, you authorize Twiggy to place this order.
                        </p>
                    </aside>
                </div>
            </div>
        </div>
    );
}
