import { useState, useEffect } from "react";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";
import type { RegisteredProfile, LoggedInProfile } from "./api/auth";

import logo from "./assets/logo.png";
import desktopLogo from "./assets/logo-desktop.png";
import dumbbell from "./assets/dumbbell.png";

export default function App() {
  const [register , setRegister] = useState(false);
  const [newcomer, setNewcomer] = useState<RegisteredProfile |null>(null);
  const [profile, setProfile] = useState<LoggedInProfile | null>(null);

  useEffect(()=>{
    if(!profile)return
    const timeRemaining = profile.exp * 1000 - Date.now();
    const timer = window.setTimeout(()=> setProfile(null), timeRemaining)
    return () => window.clearTimeout(timer)
  }, [profile])

  function logInOpen(newcomer: RegisteredProfile|null = null){
    setNewcomer(newcomer)
    setRegister(false)
  }
  function succesFulLogin(datas: LoggedInProfile){
    setNewcomer(null)
    setProfile(datas)
  }

  function quit(){
    setProfile(null)
    logInOpen()
  }

  let content
  if(profile){
    content = (
      <section>
        <h1>Sikeres bejelentkezés</h1>
        <dl >
          <dt>Felhasználói azonosító</dt>
          <dd>{profile.felhasznaloId}</dd>
          <dt>Szerepkör</dt>
          <dd>{profile.szerepkor}</dd>
        </dl>
        <button type="button" className="primary" onClick={quit}>Kijelentkezés</button>
      </section>
    )
  }else if(register){
    content = <RegisterForm onRegistered={logInOpen}/>
  }else{
    content = (
      <LoginForm 
      newcomer={newcomer}
      onLogin={succesFulLogin} 
      onRegister={()=> setRegister(true)}
    />);
  
  }

  return (
    <>
      <header className="brand">
        <picture>
          <source media="(min-width: 992px)" srcSet={desktopLogo} />
          <img src={logo} alt="Dumbbell" width={142} height={25} />
        </picture>
      </header>
      <main className="layout">
        <div className="auth-art" aria-hidden="true">
          <span>Dumbbell</span>
          <img src={dumbbell} alt="" width={697} height={457} />
        </div>
        <div className="content">{content}</div>
      </main>
    </>
  );
}
