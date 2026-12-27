import { ShoppingBag, Menu } from "lucide-react";


export default function Header ( { onOpenCart, onOpenMenu } )
{
    return (
        <header className="h-[64px] sm:h-[72px] shrink-0 flex items-center justify-between px-3 sm:px-5 md:px-9 border-b border-[#382418]/10">
            <div className="flex items-center gap-3">
                <button
                    onClick={ onOpenMenu }
                    className="md:hidden p-2 -ml-2 rounded-lg text-[#382418] hover:bg-white/60"
                    aria-label="Open navigation menu"
                >
                    <Menu size={ 22 } />
                </button>

                <div>
                    <p className="text-sm font-medium text-[#382418]">
                        Your food companion
                    </p>
                    <p className="text-xs text-[#806F61]">
                        A little magic in every meal.
                    </p>
                </div>
            </div>

            <button
                onClick={ onOpenCart }
                className="relative flex items-center gap-2
          px-4 py-2.5 rounded-xl
          border border-[#382418]/15
          bg-white/40 backdrop-blur-xl
          text-[#382418] hover:bg-white/70 transition"
            >
                <ShoppingBag size={ 18 } />
                <span className="hidden sm:inline text-sm font-medium">
                    Your cart
                </span>
            </button>
        </header >
    );
}