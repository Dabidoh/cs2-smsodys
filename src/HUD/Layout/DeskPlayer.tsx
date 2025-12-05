import React from "react";
import { Player } from "csgogsi-socket";

interface Props {
  player: Player;
  side: "CT" | "T";
  teamLogo?: string | null;
}

export default class DeskPlayer extends React.Component<Props> {
  render() {
    const { player, side, teamLogo } = this.props;
    const isDead = player.state.health === 0;

    return (
      <div className={`desk-player-card ${side} ${isDead ? 'dead' : ''}`}>
        
        {/* PHOTO CONTAINER */}
        <div className="dp-photo-container">
            
            {/* 1. THE BACKGROUND LOGO */}
            {teamLogo && (
                <img src={teamLogo} className="dp-team-bg" alt="Team Background" />
            )}

            {/* 2. THE PLAYER PHOTO */}
            {player.avatar ? (
                <img src={player.avatar} alt={player.name} className="dp-avatar" />
            ) : (
                <div className="dp-avatar-placeholder" />
            )}

            {/* 3. OPTIONAL: PLAYER NAME AT BOTTOM */}
            {/* Remove this block if you want ONLY the image/logo and no text */}
            <div className="dp-name-label">
                {player.name}
            </div>
        </div>
      </div>
    );
  }
}