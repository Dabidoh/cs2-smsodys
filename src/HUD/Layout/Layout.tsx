import React from "react";
import TeamBox from "./../Players/TeamBox";
import MatchBar from "../MatchBar/MatchBar";
import SeriesBox from "../MatchBar/SeriesBox";
import Observed from "./../Players/Observed";
import { CSGO, Team } from "csgogsi-socket";
import { Match } from "../../api/interfaces";
import RadarMaps from "./../Radar/RadarMaps";
import Trivia from "../Trivia/Trivia";
import SideBox from '../SideBoxes/SideBox';
import { GSI, actions } from "./../../App";
import MoneyBox from '../SideBoxes/Money';
import UtilityLevel from '../SideBoxes/UtilityLevel';
import Killfeed from "../Killfeed/Killfeed";
import MapSeries from "../MapSeries/MapSeries";
import Overview from "../Overview/Overview";
import Tournament from "../Tournament/Tournament";
import Pause from "../PauseTimeout/Pause";
import Timeout from "../PauseTimeout/Timeout";
import PlayerCamera from "../Camera/Camera";
import StagePlayer from "./StagePlayer";
import DeskPlayer from "./DeskPlayer";

interface Props {
  game: CSGO,
  match: Match | null
}

interface State {
  winner: Team | null,
  showWin: boolean,
  forceHide: boolean
}

export default class Layout extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      winner: null,
      showWin: false,
      forceHide: false
    }
  }

  componentDidMount() {
    GSI.on('roundEnd', score => {
      this.setState({ winner: score.winner, showWin: true }, () => {
        setTimeout(() => {
          this.setState({ showWin: false })
        }, 4000)
      });
    });
    actions.on("boxesState", (state: string) => {
      if (state === "show") {
        this.setState({ forceHide: false });
      } else if (state === "hide") {
        this.setState({ forceHide: true });
      }
    });
  }

  getVeto = () => {
    const { game, match } = this.props;
    const { map } = game;
    if (!match) return null;
    const mapName = map.name.substring(map.name.lastIndexOf('/') + 1);
    const veto = match.vetos.find(veto => veto.mapName === mapName);
    if (!veto) return null;
    return veto;
  }

  render() {
    const { game, match } = this.props;

    // --- DEBUGGING LOG ---
    console.log("Rendering Layout. URL is:", window.location.href);
    
    let isStageCT = window.location.href.indexOf("view=stage_ct") > -1;
    let isStageT = window.location.href.indexOf("view=stage_t") > -1;
    const isDeskCT = window.location.href.indexOf("view=desk_ct") > -1;
    const isDeskT = window.location.href.indexOf("view=desk_t") > -1;

    // FORCE IT TO TRUE 
    // isStageCT = true;

    // CT BLOCK
    if (isStageCT) {
      const teamData = game.map.team_ct;
      const ctPlayers = game.players.filter(p => p.team.side === "CT");
      
      return (
        <div className="stage-wrapper">
            {/* ... Header ... */}
            <div className="stage-row-container">
                {ctPlayers.map(player => (
                    <StagePlayer 
                        key={player.steamid} 
                        player={player} 
                        side="CT" 
                        teamLogo={teamData.logo}
                    /> 
                ))}
            </div>
        </div>
      );
    }

    // T BLOCK
    if (isStageT) {
      const teamData = game.map.team_t;
      const tPlayers = game.players.filter(p => p.team.side === "T");
      
      return (
        <div className="stage-wrapper">
            {/* ... Header ... */}
            <div className="stage-row-container">
                {tPlayers.map(player => (
                    <StagePlayer 
                        key={player.steamid} 
                        player={player} 
                        side="T" 
                        teamLogo={teamData.logo}
                    /> 
                ))}
            </div>
        </div>
      );
    }

    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    
    // ----------------------------------------------------
    // NEW: DESK VIEW - CT
    // ----------------------------------------------------
    if (isDeskCT) {
      const teamData = game.map.team_ct;
      const ctPlayers = game.players.filter(p => p.team.side === "CT");
      
      // Try to get logo from Game State, fallback to Match Config
      // const teamLogo = teamData.logo || (match?.left?.id === teamData.id ? match.left.logo : match?.right.logo) || null;

      return (
        <div className="stage-wrapper"> 
            <div className="stage-row-container">
                {ctPlayers.map(player => (
                    <DeskPlayer 
                        key={player.steamid} 
                        player={player} 
                        side="CT" 
                        teamLogo={teamData.logo} 
                    /> 
                ))}
            </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // NEW: DESK VIEW - T
    // ---------------------------------------------------- 
    if (isDeskT) {
      const teamData = game.map.team_t;
      const tPlayers = game.players.filter(p => p.team.side === "T");

      // Try to get logo from Game State, fallback to Match Config
      // const teamLogo = teamData.logo || (match?.left?.id === teamData.id ? match.left.logo : match?.right.logo) || null;
      
      return (
        <div className="stage-wrapper">
            <div className="stage-row-container">
                {tPlayers.map(player => (
                    <DeskPlayer 
                        key={player.steamid} 
                        player={player} 
                        side="T" 
                        teamLogo={teamData.logo} 
                    /> 
                ))}
            </div>
        </div>
      );
    }
    // --------------------------------------------------------

    // NORMAL HUD LOGIC (Your original code)
    const left = game.map.team_ct.orientation === "left" ? game.map.team_ct : game.map.team_t;
    const right = game.map.team_ct.orientation === "left" ? game.map.team_t : game.map.team_ct;

    const leftPlayers = game.players.filter(player => player.team.side === left.side);
    const rightPlayers = game.players.filter(player => player.team.side === right.side);
    const isFreezetime = (game.round && game.round.phase === "freezetime") || game.phase_countdowns.phase === "freezetime";
    const { forceHide } = this.state;

    return (
      <div className="layout">
        <div className={`players_alive`}>
          <div className="title_container">Players alive</div>
          <div className="counter_container">
            <div className={`team_counter ${left.side}`}>{leftPlayers.filter(player => player.state.health > 0).length}</div>
            <div className={`vs_counter`}>VS</div>
            <div className={`team_counter ${right.side}`}>{rightPlayers.filter(player => player.state.health > 0).length}</div>
          </div>
        </div>
        <Killfeed />
        <Overview match={match} map={game.map} players={game.players || []} />
        <RadarMaps match={match} map={game.map} game={game} />
        <MatchBar map={game.map} phase={game.phase_countdowns} bomb={game.bomb} match={match} />
        <Pause  phase={game.phase_countdowns}/>
        <Timeout map={game.map} phase={game.phase_countdowns} />
        <SeriesBox map={game.map} phase={game.phase_countdowns} match={match} />

        <Tournament />

        <Observed player={game.player} veto={this.getVeto()} round={game.map.round+1}/>

        <TeamBox team={left} players={leftPlayers} side="left" current={game.player} />
        <TeamBox team={right} players={rightPlayers} side="right" current={game.player} />

        <Trivia />

        <MapSeries teams={[left, right]} match={match} isFreezetime={isFreezetime} map={game.map} />
        <div className={"boxes left"}>
          <UtilityLevel side={left.side} players={game.players} show={isFreezetime && !forceHide} />
          <SideBox side="left" hide={forceHide} />
          <MoneyBox
            team={left.side}
            side="left"
            loss={Math.min(left.consecutive_round_losses * 500 + 1400, 3400)}
            equipment={leftPlayers.map(player => player.state.equip_value).reduce((pre, now) => pre + now, 0)}
            money={leftPlayers.map(player => player.state.money).reduce((pre, now) => pre + now, 0)}
            show={isFreezetime && !forceHide}
          />
        </div>
        <div className={"boxes right"}>
          <UtilityLevel side={right.side} players={game.players} show={isFreezetime && !forceHide} />
          <SideBox side="right" hide={forceHide} />
          <MoneyBox
            team={right.side}
            side="right"
            loss={Math.min(right.consecutive_round_losses * 500 + 1400, 3400)}
            equipment={rightPlayers.map(player => player.state.equip_value).reduce((pre, now) => pre + now, 0)}
            money={rightPlayers.map(player => player.state.money).reduce((pre, now) => pre + now, 0)}
            show={isFreezetime && !forceHide}
          />
        </div>
      </div>
    );
  }
}
