import { Plus, Flame, Leaf } from "lucide-react";

const MenuCard = ( { dish, onAdd } ) =>
{
    const isVeg = dish.veg_type === "veg";

    return (
        <div className="flex gap-4 p-4 bg-white/55 backdrop-blur-xl border border-[#382418]/10 rounded-2xl">
            <div className="w-24 h-24 shrink-0 rounded-xl bg-[#E7D8C5] flex items-center justify-center text-xs text-[#806F61]">
                Food
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2">
                    <h3 className="font-semibold text-[#382418]">
                        { dish.name }
                    </h3>

                    <span className="font-semibold text-[#382418]">
                        ₹{ dish.price }
                    </span>
                </div>

                <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#806F61]">
                    <span className="flex items-center gap-1">
                        { isVeg ? (
                            <Leaf size={ 13 } />
                        ) : (
                            <Flame size={ 13 } />
                        ) }
                        { dish.veg_type }
                    </span>

                    <span>Spice level: { dish.spice_level ?? "—" }</span>

                    <span>{ dish.prep_minutes ?? "—" } min</span>
                </div>

                <button
                    onClick={ () => onAdd( dish ) }
                    className="mt-3 flex items-center gap-2 bg-[#382418] text-[#F2E8DA] px-4 py-2 rounded-xl text-xs font-medium hover:bg-[#513625] transition"
                >
                    <Plus size={ 14 } />
                    Add to cart
                </button>
            </div>
        </div>
    );
};

export default MenuCard;