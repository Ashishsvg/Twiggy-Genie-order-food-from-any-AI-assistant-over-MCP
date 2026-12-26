
import { Trash2, Plus, Minus } from "lucide-react";

export default function CartItem ( { item, onRemove } )
{
    const dish =
        typeof item.dishId === "object" && item.dishId !== null
            ? item.dishId
            : typeof item.dish === "object" && item.dish !== null
                ? item.dish
                : item;

    const dishName = dish.name || item.name || "Unknown dish";
    const price = Number( dish.price ?? item.price ?? 0 );
    const quantity = Number( item.quantity || 1 );
    const dishId =
        dish._id || dish.id ||
        ( typeof item.dishId === "string" ? item.dishId : null ) ||
        item.dish?._id ||
        item.dish?.id;

    return (
        <div className="flex items-center gap-4 py-4 border-b border-[#382418]/10">
            {/* Dish details */ }
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-[#382418] truncate">
                    { dishName }
                </h4>

                <p className="text-sm text-[#806F61] mt-1">
                    ₹{ price.toFixed( 2 ) } each
                </p>

                <p className="text-xs text-[#806F61] mt-1">
                    Quantity: { quantity }
                </p>
            </div>

            {/* Price and remove */ }
            <div className="flex flex-col items-end gap-2">
                <span className="font-semibold text-[#382418]">
                    ₹{ ( price * quantity ).toFixed( 2 ) }
                </span>

                <button
                    onClick={ () => onRemove( dishId ) }
                    disabled={ !dishId }
                    className="p-2 rounded-lg text-[#806F61] hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40"
                    title="Remove item"
                >
                    <Trash2 size={ 16 } />
                </button>
            </div>
        </div>
    );
}
