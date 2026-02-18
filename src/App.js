import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

function App() {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const exchangeCodeForToken = useCallback(async (code) => {
    setLoading(true);
    try {
      console.log('Code received:', code);
      console.log('Redirect URI:', process.env.REACT_APP_REDIRECT_URI);
      console.log('Client ID:', process.env.REACT_APP_LINKEDIN_CLIENT_ID);

      const tokenResponse = await fetch('/oauth/v2/accessToken', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code,
          client_id: process.env.REACT_APP_LINKEDIN_CLIENT_ID,
          client_secret: process.env.REACT_APP_LINKEDIN_CLIENT_SECRET,
          redirect_uri: process.env.REACT_APP_REDIRECT_URI,
        }),
      });

      const tokenData = await tokenResponse.json();
      console.log('Token response:', tokenData);
      
      if (tokenData.access_token) {
        fetchUserProfile(tokenData.access_token);
      } else {
        console.error('No access token received', tokenData);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async (accessToken) => {
    try {
      const profileResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      const profileData = await profileResponse.json();
      console.log('Profile data:', profileData);
      
      setUserProfile({
        name: profileData.name || `${profileData.given_name || ''} ${profileData.family_name || ''}`.trim(),
        email: profileData.email,
        picture: profileData.picture,
      });
      
      setLoading(false);
      window.history.replaceState({}, document.title, '/');
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      exchangeCodeForToken(code);
    }
  }, [exchangeCodeForToken]);

  const handleLinkedInLogin = () => {
    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.REACT_APP_LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.REACT_APP_REDIRECT_URI)}&scope=openid%20profile%20email`;
    console.log('Auth URL:', authUrl);
    window.location.href = authUrl;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>LinkedIn Profile Fetcher</h1>
        
        {loading && <p>Loading...</p>}
        
        {!userProfile && !loading && (
          <button onClick={handleLinkedInLogin} className="linkedin-btn">
            Sign in with LinkedIn
          </button>
        )}
        
        {userProfile && (
          <div className="profile-card">
            {userProfile.picture && (
              <img 
                src={userProfile.picture} 
                alt={userProfile.name} 
                className="profile-pic"
              />
            )}
            <h2>{userProfile.name}</h2>
            <p><strong>Email:</strong> {userProfile.email}</p>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;