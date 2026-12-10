import { useState } from "react";


interface PasswordProps{
  name:string;
  label:string;
  newPassword?:boolean;
}

export function AuthField({ name, label, newPassword = false}: PasswordProps) {
  const [visible, setVisible] = useState(false);
  const passwordExp = newPassword && name === "jelszo";
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="field-control">
        <input
          id={name} name={name}
          type={visible ? "text" : "password"}
          autoComplete= {newPassword? "new-password" : "current-password"}
          minLength={newPassword? 8 : undefined}
          maxLength={128} required
          aria-describedby={passwordExp ? "jelszó-tipp" : undefined}
        />
      <button type="button" onClick={()=>setVisible(!visible)}
        aria-controls={name}
        aria-label={label + (visible ? "elrejtése": "mutatása")}>
        {visible ? "elrejtés" : "mutatás"}
        </button>
      </div>
      {passwordExp && <small id="jelszo-tipp">8-128 karakter</small>}
    </div>
  );
}
