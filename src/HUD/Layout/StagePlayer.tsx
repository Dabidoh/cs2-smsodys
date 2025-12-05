import React from "react";
import { Player, WeaponRaw } from "csgogsi-socket";
// Adjust this path if your folder structure is different
import * as WeaponIcons from "../../assets/Weapons"; 
import { Skull, Headshot, Defuse, C4 } from "../../assets/Icons"; 

interface Props {
  player: Player;
  side: "CT" | "T";
  teamLogo?: string | null;
}

export default class StagePlayer extends React.Component<Props> {
  
  getCleanName = (name: string) => {
    return name.replace("weapon_", "");
  }

  renderWeapon = (weapon: WeaponRaw | undefined, className: string = "weapon-icon") => {
    if (!weapon) return null;
    
    const cleanName = this.getCleanName(weapon.name);
    // @ts-ignore
    const WeaponComponent = WeaponIcons[cleanName]; 

    if (WeaponComponent) {
      return <WeaponComponent className={className} />;
    }
    return null; 
  }

  getActiveWeapon = (weapons: WeaponRaw[]) => {
    // 1. Primary Weapons
    const primaryTypes = [
        'Rifle', 
        'Sniper', 
        'SniperRifle', 
        'Submachine Gun', 
        'Machine Gun', 
        'Shotgun',
        'Heavy' 
    ];
    const primary = weapons.find(w => w.type && primaryTypes.includes(w.type));
    if (primary) return primary;

    // 2. Secondary (Pistol)
    const pistol = weapons.find(w => w.type === 'Pistol');
    if (pistol) return pistol;

    // 3. Fallback: Knife
    // Players always have a knife (type: "Knife")
    const knife = weapons.find(w => w.type === 'Knife');
    
    // 4. Final Fallback (e.g. Taser/Zeus if somehow no knife exists)
    // If we still found nothing, just return the first available weapon to avoid empty gaps
    return knife || weapons[0];
  }

  render() {
    const { player, side, teamLogo } = this.props;
    const weapons = Object.values(player.weapons);
    const activeWeapon = this.getActiveWeapon(weapons);
    const grenades = weapons.filter(w => w.type === "Grenade");
    const bomb = weapons.find(w => w.type === "C4");
    const isDead = player.state.health === 0;

    return (
      <div className={`stage-player-card ${side} ${player.state.health === 0 ? 'dead' : ''}`}>
        
        {/* PHOTO CONTAINER */}
        <div className="sp-photo-container">
            
            {/* 3. THE BACKGROUND LOGO */}
            {teamLogo && (
                <img src={teamLogo} className="sp-team-bg" alt="Team Background" />
            )}

            {/* THE PLAYER PHOTO */}
            {player.avatar ? (
                <img src={player.avatar} alt={player.name} className="sp-avatar" />
            ) : (
                <div className="sp-avatar-placeholder" />
            )}
        </div>

        {/* 2. HEALTH BAR */}
        <div className="sp-health-section">
            <div className="sp-health-track">
                <div 
                    className="sp-health-fill" 
                    style={{ width: `${player.state.health}%` }} 
                />
            </div>
        </div>

        {/* 3. KILLS & DEATHS */}
        <div className="sp-stats-row">
            <div className="sp-stat-group">
                <Headshot className="stat-icon" />
                <span className="stat-value">{player.stats.kills}</span>
            </div>
            <div className="sp-stat-group">
                <Skull className="stat-icon" />
                <span className="stat-value">{player.stats.deaths}</span>
            </div>
        </div>

        {/* 4. ACTIVE WEAPON */}
        <div className="sp-weapon-row">
            {this.renderWeapon(activeWeapon, "weapon-svg-large")}
        </div>

        {/* 5. UTILITY ROW - UPDATED */}
        <div className="sp-utility-row">
            
            {/* A. RENDER C4 (If T Side and has it) */}
            {bomb && (
                 <div className="utility-slot">
                    <C4 className="grenade-svg"/>
                 </div>
            )}

            {/* B. RENDER DEFUSE KIT (If CT and has it) */}
            {/* Check the player state boolean */}
            {player.state.defusekit && (
                <div className="utility-slot">
                    {/* Re-using grenade-svg class ensures it is the same size/color as grenades */}
                    <Defuse className="grenade-svg" />
                </div>
            )}

            {/* C. RENDER GRENADES */}
            {grenades.map((grenade, index) => (
                <div key={`${grenade.name}-${index}`} className="utility-slot">
                    {this.renderWeapon(grenade, "grenade-svg")}
                </div>
            ))}
        </div>
      </div>
    );
  }
}