const suggestions = [
    "I'm craving something spicy",
    "Find me street food",
    "Something healthy under ₹300",
    "Suggest a dinner for two",
];

export default function SuggestionChips ( { onSelect } )
{
    return (
        <div className="flex flex-wrap justify-center gap-2 mt-7">
            { suggestions.map( ( item ) => (
                <button
                    key={ item }
                    onClick={ () => onSelect( item ) }
                    className="px-4 py-2.5 rounded-full
            border border-[#382418]/15
            bg-white/40 backdrop-blur-lg
            text-xs sm:text-sm text-[#685344]
            hover:bg-white hover:border-[#8EC5FF]
            hover:text-[#382418] transition-all"
                >
                    { item }
                </button>
            ) ) }
        </div>
    );
}