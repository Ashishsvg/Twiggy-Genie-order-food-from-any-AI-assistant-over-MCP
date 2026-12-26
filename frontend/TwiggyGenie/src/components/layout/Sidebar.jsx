
import
{
    Plus,
    MessageSquare,
    Utensils,
    Clock3,
    Settings,
    PanelLeftClose,
    Compass,
    LogOut
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const recentChats = [
    "Spicy street food cravings",
    "Dinner for two",
    "Healthy lunch ideas",
];



export default function Sidebar ( { onNavigate, activeView = "chat" } )
{
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () =>
    {
        logout();
        navigate( "/login", { replace: true } );
    };
    return (
        <aside
            className="hidden md:flex w-[260px] shrink-0 flex-col
      border-r border-[#382418]/10 bg-white/35
      backdrop-blur-2xl p-5"
        >
            {/* Brand */ }
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#382418]
            flex items-center justify-center text-[#F2E8DA]">
                        <Utensils size={ 19 } />
                    </div>

                    <span className="text-xl font-semibold tracking-tight text-[#382418]">
                        twiggy<span className="text-[#8EC5FF]">.</span>
                    </span>
                </div>

                <button className="text-[#806F61] hover:text-[#382418]">
                    <PanelLeftClose size={ 19 } />
                </button>
            </div>

            {/* New Chat */ }
            <button
                onClick={ () => onNavigate( "chat" ) }
                className="flex items-center gap-3 w-full
        bg-[#382418] text-[#F2E8DA] rounded-xl
        px-4 py-3 text-sm font-medium
        hover:bg-[#503625] transition-colors"
            >
                <Plus size={ 18 } />
                New conversation
            </button>

            {/* Navigation */ }
            <div className="mt-9">
                <p className="text-[10px] tracking-[0.18em]
          font-semibold text-[#806F61] mb-4">
                    WORKSPACE
                </p>

                <nav className="space-y-2">
                    <button
                        onClick={ () => onNavigate( "chat" ) }
                        className={ `flex items-center gap-3 w-full
              px-3 py-2.5 rounded-lg text-sm transition
              ${ activeView === "chat"
                                ? "text-[#382418] bg-[#F2E8DA]"
                                : "text-[#806F61] hover:bg-white/60"
                            }` }
                    >
                        <MessageSquare size={ 17 } />
                        Conversations
                    </button>

                    <button
                        onClick={ () => onNavigate( "discover" ) }
                        className={ `flex items-center gap-3 w-full
              px-3 py-2.5 rounded-lg text-sm transition
              ${ activeView === "discover"
                                ? "text-[#382418] bg-[#F2E8DA]"
                                : "text-[#806F61] hover:bg-white/60"
                            }` }
                    >
                        <Compass size={ 17 } />
                        Discover restaurants
                    </button>

                    <button
                        onClick={ () => onNavigate( "orders" ) }
                        className={ `flex items-center gap-3 w-full
              px-3 py-2.5 rounded-lg text-sm transition
              ${ activeView === "orders"
                                ? "text-[#382418] bg-[#F2E8DA]"
                                : "text-[#806F61] hover:bg-white/60"
                            }` }
                    >
                        <Clock3 size={ 17 } />
                        Order history
                    </button>
                </nav>
            </div>

            {/* Recent conversations */ }
            <div className="mt-9 flex-1 min-h-0">
                <p className="text-[10px] tracking-[0.18em]
          font-semibold text-[#806F61] mb-4">
                    RECENT CONVERSATIONS
                </p>

                <div className="space-y-1">
                    { recentChats.map( ( chat ) => (
                        <button
                            key={ chat }
                            onClick={ () => onNavigate( "chat" ) }
                            className="w-full text-left px-3 py-2.5
                text-sm text-[#806F61] rounded-lg
                hover:bg-white/60 hover:text-[#382418]
                transition truncate"
                        >
                            { chat }
                        </button>
                    ) ) }
                </div>
            </div>
            <button
                onClick={ handleLogout }
                className="flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm text-[#806F61] hover:bg-red-50 hover:text-red-600 transition"
            >
                <LogOut size={ 18 } />
                Sign out
            </button>
            {/* Profile */ }
            <div className="border-t border-[#382418]/10 pt-4">
                <div className="flex items-center gap-3 w-full">
                    <div className="w-9 h-9 rounded-full bg-[#E3D4C3]
            flex items-center justify-center text-[#382418]
            font-semibold text-sm">
                        { user?.name?.charAt( 0 )?.toUpperCase() || "U" }
                    </div>

                    <div className="min-w-0">
                        <p className="text-sm font-medium text-[#382418] truncate">
                            { user?.name || "Your account" }
                        </p>
                        <p className="text-xs text-[#806F61]">
                            Food preferences
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
