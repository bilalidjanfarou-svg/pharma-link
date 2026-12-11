import { useState } from "react";

export default function Banner({ username }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="banner">
      {imageFailed ? (
        <span className="banner-fallback">Pharma-Link</span>
      ) : (
        <img
          src="/banner.jpg"
          alt="Pharma-Link : trouvez votre médicament près de chez vous"
          onError={() => setImageFailed(true)}
        />
      )}

      {username && (
        <div className="user-chip">
          <span className="avatar">{username.charAt(0).toUpperCase()}</span>
          <span className="user-name">{username}</span>
        </div>
      )}
    </div>
  );
}