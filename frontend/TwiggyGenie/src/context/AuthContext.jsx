import
{
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext( null );

export const AuthProvider = ( { children } ) =>
{
    const [ token, setToken ] = useState(
        localStorage.getItem( "twiggy_token" )
    );

    const [ loading, setLoading ] = useState( !token );
    const [ error, setError ] = useState( "" );

    const createSession = async ( profile = {} ) =>
    {
        try
        {
            setLoading( true );
            setError( "" );

            const response = await api.post( "/api/eval/token", {
                diet: profile.diet || "veg",
                allergens: profile.allergens || [],
                city: profile.city || "Pune",
                budget: profile.budget ?? 500,
            } );

            const newToken = response.data.token;

            localStorage.setItem( "twiggy_token", newToken );
            setToken( newToken );

            return newToken;
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Unable to create your session."
            );

            throw err;
        } finally
        {
            setLoading( false );
        }
    };

    const logout = () =>
    {
        localStorage.removeItem( "twiggy_token" );
        setToken( null );
    };

    useEffect( () =>
    {
        if ( !token )
        {
            createSession().catch( () => { } );
        } else
        {
            setLoading( false );
        }
    }, [] );

    return (
        <AuthContext.Provider
            value={ {
                token,
                loading,
                error,
                createSession,
                logout,
            } }
        >
            { children }
        </AuthContext.Provider>
    );
};

export const useAuth = () =>
{
    return useContext( AuthContext );
};