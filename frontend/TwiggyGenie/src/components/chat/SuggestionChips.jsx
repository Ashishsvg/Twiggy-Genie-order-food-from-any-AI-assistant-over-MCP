
const suggestions = [
    "I'm craving something spicy",
    "Find me street food",
    "Something healthy under ₹300",
    "Suggest a dinner for two",
];

export default function SuggestionChips ( { onSelect } )
{
    return (
        <div className="
            mt-6 sm:mt-7
            flex flex-wrap justify-center
            gap-2 sm:gap-3
            px-1
        ">
            { suggestions.map( ( item ) => (
                <button
                    key={ item }
                    type="button"
                    onClick={ () => onSelect( item ) }
                    className="
                        min-h-10
                        max-w-full
                        rounded-full
                        border border-[#382418]/15
                        bg-white/45 backdrop-blur-lg
                        px-3.5 py-2.5 sm:px-4
                        text-xs sm:text-sm
                        leading-5 text-[#685344]
                        transition-all duration-200
                        hover:bg-white
                        hover:border-[#8EC5FF]
                        hover:text-[#382418]
                        active:scale-[0.97]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#8EC5FF]
                    "
                >
                    { item }
                </button>
            ) ) }
        </div>
    );
}
