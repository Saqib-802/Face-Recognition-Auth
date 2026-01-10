import React, { useEffect, useState } from 'react';
import faceIO from '@faceio/fiojs';
import './App.css';

function App() {
  const [faceio, setFaceio] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const faceioInstance = new faceIO("replace with your public id");
    setFaceio(faceioInstance);
  }, []);

  function handleError(errCode) {
    const errorMessages = {
      [fioErrCode.PERMISSION_REFUSED]: "Camera access denied. Please allow camera permissions.",
      [fioErrCode.NO_FACES_DETECTED]: "No face detected. Please position yourself in front of the camera.",
      [fioErrCode.UNRECOGNIZED_FACE]: "Face not recognized. Please enroll first.",
      [fioErrCode.MANY_FACES]: "Multiple faces detected. Please ensure only one person is visible.",
      [fioErrCode.FACE_DUPLICATION]: "This face is already enrolled!",
      [fioErrCode.MINORS_NOT_ALLOWED]: "Minors are not allowed to enroll.",
      [fioErrCode.PAD_ATTACK]: "Spoof attack detected. Please use your actual face.",
      [fioErrCode.WRONG_PIN_CODE]: "Incorrect PIN code.",
      [fioErrCode.PROCESSING_ERR]: "Server error. Please try again.",
      [fioErrCode.TIMEOUT]: "Operation timed out. Please try again.",
      [fioErrCode.NETWORK_IO]: "Network connection error."
    };
    
    setStatus(errorMessages[errCode] || "An error occurred. Please try again.");
    setLoading(false);
  }

  const enrollNewUser = async () => {
    if (!faceio) return;
    
    setLoading(true);
    //test
    setStatus("Starting enrollment...");

    try {
      const userInfo = await faceio.enroll({
        locale: "auto",
        userConsent: true,
        permissionTimeout: 15,
        enrollIntroTimeout: 5, 
        idleTimeout: 20,
        payload: {
          whoami: Date.now(), 
          email: "user@example.com",
          enrolledAt: new Date().toISOString()
        }
      });

      setStatus(`✓ Enrolled Successfully! ID: ${userInfo.facialId.substring(0, 8)}...`);
      console.log("Enrollment Details:", userInfo);
      
      setTimeout(() => {
        faceio.restartSession();
        setLoading(false);
      }, 2000);
    } catch (errCode) {
      handleError(errCode);
      faceio.restartSession();
    }
  };

  const authenticateUser = async () => {
    if (!faceio) return;
    
    setLoading(true);
    setStatus("Authenticating...");

    try {
      const userData = await faceio.authenticate({
        locale: "auto",
        permissionTimeout: 15,
        idleTimeout: 20
      });

      setStatus(`✓ Welcome back! ID: ${userData.facialId.substring(0, 8)}...`);
      console.log("User Data:", userData);
      
      setTimeout(() => {
        setLoading(false);
        faceio.restartSession();
      }, 2000);
    } catch (errCode) {
      handleError(errCode);
      faceio.restartSession();
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>🔐 Face Recognition Auth</h1>
        <p className="subtitle">Secure, fast, and passwordless authentication</p>
        
        {status && (
          <div className={`status-message ${status.includes('✓') ? 'success' : 'info'}`}>
            {status}
          </div>
        )}
        
        <div className="button-group">
          <button 
            className="btn btn-primary"
            onClick={enrollNewUser}
            disabled={loading}
          >
            {loading ? "⏳ Processing..." : "📸 Enroll New User"}
          </button>
          
          <button 
            className="btn btn-secondary"
            onClick={authenticateUser}
            disabled={loading}
          >
            {loading ? "⏳ Processing..." : "🔓 Authenticate"}
          </button>
        </div>
        
        <div className="info-box">
          <p><strong>How it works:</strong></p>
          <ul>
            <li>Click "Enroll" to register your face (first time)</li>
            <li>Click "Authenticate" to log in with your face</li>
            <li>Allow camera access when prompted</li>
          </ul>
        </div>
      </div>
      
      <div id="faceio-modal"></div>
    </div>
  );
}

export default App;
