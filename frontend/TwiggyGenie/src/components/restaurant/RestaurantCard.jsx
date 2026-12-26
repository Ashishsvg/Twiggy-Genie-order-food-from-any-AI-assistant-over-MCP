import { MapPin, Star, ArrowUpRight } from "lucide-react";

const RestaurantCard = ( { restaurant, onClick } ) =>
{
    const restaurantId = restaurant._id || restaurant.id;

    return (
        <button
            onClick={ () => onClick( restaurant ) }
            className="group text-left w-full bg-white/55 backdrop-blur-xl border border-[#382418]/10 rounded-2xl overflow-hidden hover:bg-white/80 hover:-translate-y-1 transition-all duration-300"
        >
            <div className="h-40 bg-[#E7D8C5] relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center text-[#806F61] text-sm">
                    Restaurant
                </div>

                <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-md rounded-full p-2 opacity-0 group-hover:opacity-100 transition">
                    <ArrowUpRight size={ 17 } />
                </div>
            </div>

            <div className="p-4">
                <div className="flex justify-between items-start gap-3">
                    <h3 className="font-semibold text-[#382418] text-base">
                        { restaurant.name }
                    </h3>

                    <div className="flex items-center gap-1 text-sm text-[#382418] shrink-0">
                        <Star size={ 14 } fill="#D6A44D" color="#D6A44D" />
                        { restaurant.rating ?? "—" }
                    </div>
                </div>

                <p className="text-sm text-[#806F61] mt-2">
                    { restaurant.cuisine || "Restaurant" }
                </p>

                <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center gap-1 text-xs text-[#806F61]">
                        <MapPin size={ 13 } />
                        { restaurant.city || "Location unavailable" }
                    </div>

                    <span className="text-xs font-medium text-[#382418]">
                        View menu →
                    </span>
                </div>
            </div>
        </button>
    );
};

export default RestaurantCard;