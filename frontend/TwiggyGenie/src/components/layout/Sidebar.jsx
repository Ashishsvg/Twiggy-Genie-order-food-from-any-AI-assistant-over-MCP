
import
{
    Plus,
    MessageSquare,
    Utensils,
    Clock3,
    Compass,
    LogOut,
    X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const recentChats = [
    "Spicy street food cravings",
    "Dinner for two",
    "Healthy lunch ideas",
];

export default function Sidebar ( {
    onNavigate,
    activeView = "chat",
    isOpen = false,
    onClose,
} )
{
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () =>
    {
        logout();
        navigate( "/login", { replace: true } );
        onClose?.();
    };

    const handleNavigate = ( view ) =>
    {
        onNavigate( view );
        onClose?.();
    };

    return (
        <>
            {/* Mobile backdrop */ }
            { isOpen && (
                <div
                    onClick={ onClose }
                    className="fixed inset-0 z-40 bg-[#382418]/40 backdrop-blur-sm md:hidden"
                />
            ) }

            <aside
                className={ `
          fixed inset-y-0 left-0 z-50
          flex w-[280px] shrink-0 flex-col
          border-r border-[#382418]/10
          bg-[#F2E8DA]/95 backdrop-blur-2xl
          p-4 sm:p-5
          transform transition-transform duration-300 ease-out
          ${ isOpen ? "translate-x-0" : "-translate-x-full" }
          md:relative md:inset-auto md:z-auto
          md:w-[260px] md:translate-x-0
          md:bg-white/35
        `}
            >
                {/* Brand */ }
                <div className="mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#382418] text-[#F2E8DA]">
                            <Utensils size={ 19 } />
                        </div>

                        <span className="text-xl font-semibold tracking-tight text-[#382418]">
                            twiggy<span className="text-[#8EC5FF]">.</span>
                        </span>
                    </div>

                    <button
                        onClick={ onClose }
                        className="rounded-lg p-2 text-[#806F61] hover:bg-white/60 md:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={ 20 } />
                    </button>
                </div>

                {/* New Chat */ }
                <button
                    onClick={ () => handleNavigate( "chat" ) }
                    className="flex w-full items-center gap-3 rounded-xl bg-[#382418] px-4 py-3 text-sm font-medium text-[#F2E8DA] transition-colors hover:bg-[#503625]"
                >
                    <Plus size={ 18 } />
                    New conversation
                </button>

                {/* Navigation */ }
                <div className="mt-8">
                    <p className="mb-4 text-[10px] font-semibold tracking-[0.18em] text-[#806F61]">
                        WORKSPACE
                    </p>

                    <nav className="space-y-1.5">
                        { [
                            {
                                id: "chat",
                                label: "Conversations",
                                icon: MessageSquare,
                            },
                            {
                                id: "discover",
                                label: "Discover restaurants",
                                icon: Compass,
                            },
                            {
                                id: "orders",
                                label: "Order history",
                                icon: Clock3,
                            },
                        ].map( ( item ) =>
                        {
                            const Icon = item.icon;

                            return (
                                <button
                                    key={ item.id }
                                    onClick={ () => handleNavigate( item.id ) }
                                    className={ `
                    flex w-full items-center gap-3
                    rounded-lg px-3 py-3 text-sm transition
                    ${ activeView === item.id
                                            ? "bg-[#F2E8DA] text-[#382418]"
                                            : "text-[#806F61] hover:bg-white/60"
                                        }
                  `}
                                >
                                    <Icon size={ 17 } />
                                    { item.label }
                                </button>
                            );
                        } ) }
                    </nav>
                </div>

                {/* Recent Conversations */ }
                <div className="mt-8 min-h-0 flex-1">
                    <p className="mb-4 text-[10px] font-semibold tracking-[0.18em] text-[#806F61]">
                        RECENT CONVERSATIONS
                    </p>

                    <div className="space-y-1">
                        { recentChats.map( ( chat ) => (
                            <button
                                key={ chat }
                                onClick={ () => handleNavigate( "chat" ) }
                                className="w-full truncate rounded-lg px-3 py-2.5 text-left text-sm text-[#806F61] transition hover:bg-white/60 hover:text-[#382418]"
                            >
                                { chat }
                            </button>
                        ) ) }
                    </div>
                </div>

                {/* Sign Out */ }
                <button
                    onClick={ handleLogout }
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#806F61] transition hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut size={ 18 } />
                    Sign out
                </button>

                {/* Profile */ }
                <div className="mt-3 border-t border-[#382418]/10 pt-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E3D4C3] text-sm font-semibold text-[#382418]">
                            { user?.name?.charAt( 0 )?.toUpperCase() || "U" }
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#382418]">
                                { user?.name || "Your account" }
                            </p>
                            <p className="text-xs text-[#806F61]">
                                Food preferences
                            </p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
