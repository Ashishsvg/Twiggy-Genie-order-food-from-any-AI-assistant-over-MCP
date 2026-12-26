
import { useEffect, useState } from "react";
import
{
    Clock3,
    MapPin,
    Package,
    RefreshCw,
    ShoppingBag,
    XCircle,
} from "lucide-react";

import { getMyOrders, cancelOrder } from "../../services/orderService";

const statusStyles = {
    placed: "bg-blue-100 text-blue-700",
    preparing: "bg-amber-100 text-amber-700",
    out_for_delivery: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
};

const formatStatus = ( status = "" ) =>
    status.replaceAll( "_", " " ).replace( /\b\w/g, ( char ) => char.toUpperCase() );

const formatDate = ( date ) =>
    new Date( date ).toLocaleString( "en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    } );

export default function OrderHistory ()
{
    const [ orders, setOrders ] = useState( [] );
    const [ loading, setLoading ] = useState( true );
    const [ error, setError ] = useState( "" );
    const [ cancellingId, setCancellingId ] = useState( null );
    const [ message, setMessage ] = useState( "" );

    const fetchOrders = async () =>
    {
        try
        {
            setLoading( true );
            setError( "" );

            const response = await getMyOrders();
            setOrders( response.orders || [] );
        } catch ( err )
        {
            setError(
                err.response?.data?.message || "Unable to load your orders."
            );
        } finally
        {
            setLoading( false );
        }
    };

    useEffect( () =>
    {
        fetchOrders();
    }, [] );

    const handleCancel = async ( orderId ) =>
    {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if ( !confirmed ) return;

        try
        {
            setCancellingId( orderId );
            setMessage( "" );

            await cancelOrder( orderId );
            setMessage( "Order cancelled successfully." );
            await fetchOrders();
        } catch ( err )
        {
            setMessage(
                err.response?.data?.message || "Unable to cancel this order."
            );
        } finally
        {
            setCancellingId( null );
        }
    };

    if ( loading )
    {
        return (
            <div className="flex-1 flex items-center justify-center">
                <RefreshCw className="animate-spin text-[#382418]" size={ 28 } />
            </div>
        );
    }

    if ( error )
    {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
                <p className="text-red-600">{ error }</p>
                <button
                    onClick={ fetchOrders }
                    className="px-5 py-2 rounded-xl bg-[#382418] text-white"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto px-5 md:px-10 py-8">
            <div className="max-w-4xl mx-auto">

                {/* Heading */ }
                <div className="mb-8">
                    <p className="text-sm text-[#806F61] mb-2">
                        YOUR ACCOUNT
                    </p>

                    <h1 className="text-3xl font-semibold text-[#382418]">
                        Order History
                    </h1>

                    <p className="text-[#806F61] mt-2">
                        All your previous food orders in one place.
                    </p>
                </div>

                { message && (
                    <div className="mb-5 p-3 rounded-xl bg-white/60 text-[#382418] text-sm">
                        { message }
                    </div>
                ) }

                {/* Empty state */ }
                { orders.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-20 bg-white/40 border border-[#382418]/10 rounded-3xl">
                        <ShoppingBag size={ 42 } className="text-[#806F61] mb-4" />

                        <h2 className="text-xl font-semibold text-[#382418]">
                            No orders yet
                        </h2>

                        <p className="text-[#806F61] mt-2">
                            Your delicious discoveries will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        { orders.map( ( order ) =>
                        {
                            const restaurant = order.restaurantId;

                            return (
                                <div
                                    key={ order._id }
                                    className="bg-white/50 backdrop-blur-xl border border-[#382418]/10 rounded-2xl p-5 md:p-6"
                                >
                                    {/* Restaurant and status */ }
                                    <div className="flex flex-wrap justify-between gap-3">
                                        <div>
                                            <h2 className="text-lg font-semibold text-[#382418]">
                                                { restaurant?.name || "Restaurant" }
                                            </h2>

                                            <p className="flex items-center gap-1 text-sm text-[#806F61] mt-1">
                                                <MapPin size={ 14 } />
                                                { restaurant?.city || "Location unavailable" }
                                            </p>
                                        </div>

                                        <span
                                            className={ `h-fit px-3 py-1 rounded-full text-xs font-semibold ${ statusStyles[ order.status ] ||
                                                "bg-gray-100 text-gray-700"
                                                }` }
                                        >
                                            { formatStatus( order.status ) }
                                        </span>
                                    </div>

                                    <div className="border-t border-[#382418]/10 my-4" />

                                    {/* Items */ }
                                    <div className="space-y-3">
                                        { order.items.map( ( item, index ) => (
                                            <div
                                                key={ item._id || index }
                                                className="flex justify-between gap-4 text-sm"
                                            >
                                                <span className="text-[#806F61]">
                                                    { item.name } × { item.quantity }
                                                </span>

                                                <span className="text-[#382418] font-medium">
                                                    ₹{ Number( item.subtotal ).toFixed( 2 ) }
                                                </span>
                                            </div>
                                        ) ) }
                                    </div>

                                    <div className="border-t border-[#382418]/10 my-4" />

                                    {/* Order metadata */ }
                                    <div className="flex flex-wrap justify-between gap-3 text-sm">
                                        <div className="text-[#806F61] space-y-2">
                                            <p className="flex items-center gap-2">
                                                <Clock3 size={ 15 } />
                                                { formatDate( order.createdAt ) }
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <Package size={ 15 } />
                                                ETA: { order.estimatedDeliveryMinutes } minutes
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-[#806F61] text-xs">
                                                TOTAL PAID
                                            </p>
                                            <p className="text-xl font-semibold text-[#382418]">
                                                ₹{ Number( order.total ).toFixed( 2 ) }
                                            </p>
                                        </div>
                                    </div>

                                    {/* Actions */ }
                                    <div className="flex justify-end gap-3 mt-5">
                                        { ![ "delivered", "cancelled" ].includes( order.status ) && (
                                            <button
                                                onClick={ () => handleCancel( order._id ) }
                                                disabled={ cancellingId === order._id }
                                                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm hover:bg-red-50 disabled:opacity-50"
                                            >
                                                <XCircle size={ 15 } />
                                                { cancellingId === order._id
                                                    ? "Cancelling..."
                                                    : "Cancel order" }
                                            </button>
                                        ) }

                                        <button
                                            onClick={ fetchOrders }
                                            className="px-4 py-2 rounded-xl bg-[#382418] text-white text-sm hover:bg-[#513522]"
                                        >
                                            Refresh status
                                        </button>
                                    </div>
                                </div>
                            );
                        } ) }
                    </div>
                ) }
            </div>
        </div>
    );
}
