import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ChatWindow from "../chat/ChatWindow";
import RestaurantExplorer from "../restaurant/RestaurantExplorer";
import CheckoutPage from "../checkout/CheckoutPage";
import CartDrawer from "../cart/CartDrawer";
import OrderHistory from "../../components/orders/OrderHistory"

export default function AppLayout ()
{
    const [ activeView, setActiveView ] = useState( "chat" );
    const [ cartOpen, setCartOpen ] = useState( false );

    return (
        <div className="min-h-screen bg-[#F2E8DA] p-0 md:p-3">

            <div className="min-h-screen md:min-h-[calc(100vh-24px)]
        flex overflow-hidden md:rounded-2xl
        border border-[#382418]/10
        bg-gradient-to-br from-[#F7F0E7] to-[#F2E8DA]
        shadow-2xl shadow-[#382418]/5">

                <Sidebar
                    onNavigate={ setActiveView }
                    activeView={ activeView }
                />


                <div className="flex-1 min-w-0 flex flex-col">
                    <Header onOpenCart={ () => setCartOpen( true ) } />

                    { activeView === "chat" && (
                        <ChatWindow />
                    ) }

                    { activeView === "discover" && (
                        <RestaurantExplorer />
                    ) }

                    { activeView === "checkout" && (
                        <CheckoutPage
                            onBack={ () => setActiveView( "discover" ) }
                            onNavigateToOrders={ () => setActiveView( "orders" ) }
                            onOrderPlaced={ ( order ) =>
                            {
                                console.log( "Order successfully placed:", order );
                            } }
                        />
                    ) }

                    { activeView === "orders" && (
                        <div className="flex-1 flex items-center justify-center text-[#806F61]">
                            <OrderHistory />
                        </div>
                    ) }
                    <CartDrawer
                        isOpen={ cartOpen }
                        onClose={ () => setCartOpen( false ) }
                        onCheckout={ () =>
                        {
                            setCartOpen( false );
                            setActiveView( "checkout" );
                        } }
                    />
                </div>

            </div>
        </div>
    );
}