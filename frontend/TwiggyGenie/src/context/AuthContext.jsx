
import
{
    createContext,
    useContext,
    useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext( null );

export const AuthProvider = ( { children } ) =>
{
    const [ token, setToken ] = useState(
        localStorage.getItem( "twiggy_token" )
    );

    const [ user, setUser ] = useState( () =>
    {
        const savedUser = localStorage.getItem( "twiggy_user" );
        return savedUser ? JSON.parse( savedUser ) : null;
    } );

    const [ loading, setLoading ] = useState( false );
    const [ error, setError ] = useState( "" );

    // Save authentication data
    const saveAuth = ( data ) =>
    {
        localStorage.setItem( "twiggy_token", data.token );
        localStorage.setItem( "twiggy_user", JSON.stringify( data.user ) );

        setToken( data.token );
        setUser( data.user );
    };

    // REGISTER
    const register = async ( formData ) =>
    {
        try
        {
            setLoading( true );
            setError( "" );

            const response = await api.post( "/api/register", formData );

            saveAuth( response.data );

            return response.data;
        } catch ( err )
        {
            const message =
                err.response?.data?.message || "Registration failed.";

            setError( message );
            throw err;
        } finally
        {
            setLoading( false );
        }
    };

    // LOGIN
    const login = async ( credentials ) =>
    {
        try
        {
            setLoading( true );
            setError( "" );

            const response = await api.post( "/api/login", credentials );

            saveAuth( response.data );

            return response.data;
        } catch ( err )
        {
            const message =
                err.response?.data?.message || "Login failed.";

            setError( message );
            throw err;
        } finally
        {
            setLoading( false );
        }
    };

    // EVALUATION SESSION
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

            const data = {
                token: response.data.token,
                user: null,
            };

            localStorage.setItem( "twiggy_token", data.token );
            localStorage.removeItem( "twiggy_user" );

            setToken( data.token );
            setUser( null );

            return data.token;
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Unable to create evaluation session."
            );

            throw err;
        } finally
        {
            setLoading( false );
        }
    };

    // LOGOUT
    const logout = () =>
    {
        localStorage.removeItem( "twiggy_token" );
        localStorage.removeItem( "twiggy_user" );

        setToken( null );
        setUser( null );
        setError( "" );
    };

    return (
        <AuthContext.Provider
            value={ {
                token,
                user,
                loading,
                error,
                register,
                login,
                logout,
                createSession,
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
