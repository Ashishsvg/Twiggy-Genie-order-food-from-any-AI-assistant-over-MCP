
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login ()
{
    const navigate = useNavigate();
    const { login, loading } = useAuth();

    const [ showPassword, setShowPassword ] = useState( false );
    const [ error, setError ] = useState( "" );

    const [ formData, setFormData ] = useState( {
        email: "",
        password: "",
    } );

    const handleChange = ( e ) =>
    {
        setFormData( ( prev ) => ( {
            ...prev,
            [ e.target.name ]: e.target.value,
        } ) );
    };

    const handleSubmit = async ( e ) =>
    {
        e.preventDefault();
        setError( "" );

        try
        {
            await login( formData );
            navigate( "/chat", { replace: true } );
        } catch ( err )
        {
            setError(
                err.response?.data?.message || "Invalid email or password."
            );
        }
    };

    const inputClass =
        "w-full rounded-xl border border-[#382418]/15 bg-white/60 px-4 py-3 text-sm text-[#382418] outline-none transition focus:border-[#382418]/50 focus:bg-white";

    return (
        <div className="min-h-screen bg-[#F2E8DA] flex items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-5xl grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-[#382418]/10 bg-white/30 shadow-xl">

                {/* LEFT PANEL */ }
                <div className="hidden lg:flex flex-col justify-between bg-[#382418] p-12 text-[#F2E8DA]">
                    <div>
                        <div className="flex items-center gap-2 text-lg font-semibold">
                            <Sparkles size={ 21 } />
                            Twiggy Genie
                        </div>

                        <div className="mt-28">
                            <p className="text-sm tracking-[0.2em] text-[#C6AD96]">
                                YOUR PERSONAL FOOD COMPANION
                            </p>

                            <h1 className="mt-5 text-5xl font-semibold leading-tight">
                                Good to
                                <br />
                                have you
                                <br />
                                <span className="font-serif italic text-[#8EC5FF]">
                                    back.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-sm text-[#D7C4AE] leading-relaxed">
                                Your favourite meals, restaurants and cravings
                                are just one conversation away.
                            </p>
                        </div>
                    </div>

                    <p className="text-sm text-[#B9A18A]">
                        Discover. Decide. Delicious.
                    </p>
                </div>

                {/* LOGIN FORM */ }
                <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-16">
                    <div className="mb-10">
                        <div className="flex items-center gap-2 font-semibold text-[#382418] lg:hidden">
                            <Sparkles size={ 20 } />
                            Twiggy Genie
                        </div>

                        <p className="mt-6 text-sm text-[#806F61]">
                            WELCOME BACK
                        </p>

                        <h2 className="mt-2 text-3xl font-semibold text-[#382418]">
                            Sign in to your account
                        </h2>

                        <p className="mt-2 text-sm text-[#806F61]">
                            Let's find something delicious today.
                        </p>
                    </div>

                    <form onSubmit={ handleSubmit } className="space-y-5">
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
                                    placeholder="Enter your password"
                                    className={ `${ inputClass } pr-12` }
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
                            { loading ? "Signing in..." : "Sign in" }
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-[#806F61]">
                        Don't have an account?{ " " }
                        <Link
                            to="/register"
                            className="font-semibold text-[#382418] underline underline-offset-4"
                        >
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
