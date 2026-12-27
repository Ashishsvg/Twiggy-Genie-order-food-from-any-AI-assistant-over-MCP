
import { useState } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import ChatWindow from "../chat/ChatWindow";
import RestaurantExplorer from "../restaurant/RestaurantExplorer";
import CheckoutPage from "../checkout/CheckoutPage";
import CartDrawer from "../cart/CartDrawer";
import OrderHistory from "../../components/orders/OrderHistory";

export default function AppLayout ()
{
    const [ activeView, setActiveView ] = useState( "chat" );
    const [ cartOpen, setCartOpen ] = useState( false );
    const [ sidebarOpen, setSidebarOpen ] = useState( false );

    const handleNavigate = ( view ) =>
    {
        setActiveView( view );
        setSidebarOpen( false );
    };

    return (
        <div className="h-[100dvh] overflow-hidden bg-[#F2E8DA] p-0 md:p-3">

            <div className="
                flex h-full min-h-0 overflow-hidden
                border border-[#382418]/10
                bg-gradient-to-br from-[#F7F0E7] to-[#F2E8DA]
                shadow-2xl shadow-[#382418]/5
                md:rounded-2xl
            ">

                <Sidebar
                    onNavigate={ handleNavigate }
                    activeView={ activeView }
                    isOpen={ sidebarOpen }
                    onClose={ () => setSidebarOpen( false ) }
                />

                <div className="flex min-w-0 min-h-0 flex-1 flex-col">

                    <Header
                        onOpenCart={ () => setCartOpen( true ) }
                        onOpenMenu={ () => setSidebarOpen( true ) }
                    />

                    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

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
                            <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 md:p-8">
                                <OrderHistory />
                            </div>
                        ) }

                    </main>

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
