
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const allergyOptions = [
    "dairy",
    "egg",
    "gluten",
    "peanut",
    "shellfish",
    "soy",
    "tree_nut",
];

export default function Register ()
{
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [ showPassword, setShowPassword ] = useState( false );
    const [ error, setError ] = useState( "" );

    const [ formData, setFormData ] = useState( {
        name: "",
        email: "",
        password: "",
        address: "",
        city: "Pune",
        diet: "veg",
        allergens: [],
        defaultBudget: 500,
    } );

    const handleChange = ( e ) =>
    {
        const { name, value } = e.target;

        setFormData( ( prev ) => ( {
            ...prev,
            [ name ]: value,
        } ) );
    };

    const handleAllergyChange = ( allergy ) =>
    {
        setFormData( ( prev ) => ( {
            ...prev,
            allergens: prev.allergens.includes( allergy )
                ? prev.allergens.filter( ( item ) => item !== allergy )
                : [ ...prev.allergens, allergy ],
        } ) );
    };

    const handleSubmit = async ( e ) =>
    {
        e.preventDefault();
        setError( "" );

        if ( !formData.defaultBudget || Number( formData.defaultBudget ) <= 0 )
        {
            setError( "Please enter a valid budget." );
            return;
        }

        try
        {
            const payload = {
                ...formData,
                defaultBudget: Number( formData.defaultBudget ),
            };

            await register( payload );
            navigate( "/chat", { replace: true } );
        } catch ( err )
        {
            setError(
                err.response?.data?.message || "Registration failed."
            );
        }
    };

    const inputClass =
        "w-full min-w-0 rounded-xl border border-[#382418]/15 bg-white/60 px-4 py-3 text-base sm:text-sm text-[#382418] outline-none transition focus:border-[#382418]/50 focus:bg-white";

    return (
        <div className="min-h-screen bg-[#F2E8DA] flex items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-6xl grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-[#382418]/10 bg-white/30 shadow-xl">

                {/* LEFT PANEL */ }
                <div className="hidden lg:flex flex-col justify-between bg-[#382418] p-12 text-[#F2E8DA]">
                    <div>
                        <div className="flex items-center gap-2 text-lg font-semibold">
                            <Sparkles size={ 21 } />
                            Twiggy Genie
                        </div>

                        <div className="mt-24">
                            <p className="text-sm tracking-[0.2em] text-[#C6AD96]">
                                YOUR PERSONAL FOOD COMPANION
                            </p>

                            <h1 className="mt-5 text-5xl font-semibold leading-tight">
                                Good food.
                                <br />
                                Better choices.
                                <br />
                                <span className="font-serif italic text-[#8EC5FF]">
                                    Your way.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-sm text-[#D7C4AE] leading-relaxed">
                                Tell us what you love, what you avoid, and
                                how much you want to spend. We'll take care
                                of the rest.
                            </p>
                        </div>
                    </div>

                    <p className="text-sm text-[#B9A18A]">
                        Discover. Decide. Delicious.
                    </p>
                </div>

                {/* REGISTRATION FORM */ }
                <div className="p-4 sm:p-8 lg:p-12">
                    <div className="mb-8">
                        <div className="flex items-center gap-2 font-semibold text-[#382418] lg:hidden">
                            <Sparkles size={ 20 } />
                            Twiggy Genie
                        </div>

                        <p className="mt-6 text-sm text-[#806F61]">
                            LET'S GET YOU STARTED
                        </p>

                        <h2 className="mt-2 text-3xl font-semibold text-[#382418]">
                            Create your account
                        </h2>

                        <p className="mt-2 text-sm text-[#806F61]">
                            A few details before we find your next favourite meal.
                        </p>
                    </div>

                    <form onSubmit={ handleSubmit } className="space-y-5">

                        {/* PERSONAL DETAILS */ }
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[#382418] mb-2">
                                    Full name
                                </label>
                                <input
                                    name="name"
                                    value={ formData.name }
                                    onChange={ handleChange }
                                    placeholder="Your name"
                                    className={ inputClass }
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#382418] mb-2">
                                    City
                                </label>
                                <input
                                    name="city"
                                    value={ formData.city }
                                    onChange={ handleChange }
                                    placeholder="Your city"
                                    className={ inputClass }
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Email address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={ formData.email }
                                onChange={ handleChange }
                                placeholder="you@example.com"
                                className={ inputClass }
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={ showPassword ? "text" : "password" }
                                    name="password"
                                    value={ formData.password }
                                    onChange={ handleChange }
                                    placeholder="Create a password"
                                    className={ `${ inputClass } pr-12` }
                                    minLength={ 6 }
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={ () => setShowPassword( ( prev ) => !prev ) }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#806F61]"
                                >
                                    { showPassword ? (
                                        <EyeOff size={ 18 } />
                                    ) : (
                                        <Eye size={ 18 } />
                                    ) }
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Delivery address
                            </label>
                            <input
                                name="address"
                                value={ formData.address }
                                onChange={ handleChange }
                                placeholder="Your delivery address"
                                className={ inputClass }
                                required
                            />
                        </div>

                        {/* DIETARY PREFERENCE */ }
                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Dietary preference
                            </label>

                            <select
                                name="diet"
                                value={ formData.diet }
                                onChange={ handleChange }
                                className={ inputClass }
                            >
                                <option value="veg">Vegetarian</option>
                                <option value="jain">Jain</option>
                                <option value="eggetarian">Eggetarian</option>
                                <option value="nonveg">Non-vegetarian</option>
                            </select>
                        </div>

                        {/* ALLERGIES */ }
                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Allergies
                            </label>

                            <p className="text-xs text-[#806F61] mb-3">
                                Select any ingredients you need to avoid.
                            </p>

                            <div className="flex flex-wrap gap-2">
                                { allergyOptions.map( ( allergy ) =>
                                {
                                    const selected = formData.allergens.includes( allergy );

                                    return (
                                        <button
                                            key={ allergy }
                                            type="button"
                                            onClick={ () => handleAllergyChange( allergy ) }
                                            className={ `px-3 py-2 rounded-lg border text-xs font-medium capitalize transition ${ selected
                                                ? "bg-[#382418] text-[#F2E8DA] border-[#382418]"
                                                : "bg-white/50 text-[#806F61] border-[#382418]/15 hover:border-[#382418]/40"
                                                }` }
                                        >
                                            { allergy.replace( "_", " " ) }
                                        </button>
                                    );
                                } ) }
                            </div>
                        </div>

                        {/* BUDGET */ }
                        <div>
                            <label className="block text-sm font-medium text-[#382418] mb-2">
                                Default food budget (₹)
                            </label>

                            <input
                                type="number"
                                name="defaultBudget"
                                value={ formData.defaultBudget }
                                onChange={ handleChange }
                                min="1"
                                className={ inputClass }
                                required
                            />
                        </div>

                        { error && (
                            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                { error }
                            </p>
                        ) }

                        <button
                            type="submit"
                            disabled={ loading }
                            className="w-full rounded-xl bg-[#8EC5FF] py-3.5 font-semibold text-[#382418] transition hover:bg-[#79B8F5] disabled:opacity-60"
                        >
                            { loading ? "Creating account..." : "Create account" }
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-[#806F61]">
                        Already have an account?{ " " }
                        <Link
                            to="/login"
                            className="font-semibold text-[#382418] underline underline-offset-4"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
