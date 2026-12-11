function CEndPanel(){
    var _iScore;
    
    var _oBg;
    var _oGroup;    
    var _oMsgText;
    var _oTotScoreText;
    var _oScoreTimeText;
    var _oScoreWin;
    var _oButHome;
    var _oButRestart;
    var _oListener;
    var _oThis;
    
    this._init = function(){
        
        _oGroup = new createjs.Container();
        _oGroup.visible=false;
        
        _oBg = createBitmap(s_oSpriteLibrary.getSprite("msg_box"));
        _oListener = _oBg.on("click",function(){});
        _oGroup.addChild(_oBg);

        _oMsgText = new CTLText(_oGroup, 
                    CANVAS_WIDTH/2-300, (CANVAS_HEIGHT/2)-162, 600, 60, 
                    50, "center", "#fff", PRIMARY_FONT, 1,
                    0, 0,
                    " ",
                    true, true, false,
                    false );
                    

        
        _oScoreTimeText = new CTLText(_oGroup, 
                    CANVAS_WIDTH/2-300, (CANVAS_HEIGHT/2) - 60, 600, 30, 
                    30, "center", "#fff", PRIMARY_FONT, 1,
                    0, 0,
                    " ",
                    true, true, false,
                    false );

        
        _oScoreWin = new CTLText(_oGroup, 
                    CANVAS_WIDTH/2-300, (CANVAS_HEIGHT/2)-20, 600, 30, 
                    30, "center", "#fff", PRIMARY_FONT, 1,
                    0, 0,
                    " ",
                    true, true, false,
                    false );
                    

        
        _oTotScoreText = new CTLText(_oGroup, 
                    CANVAS_WIDTH/2-300, (CANVAS_HEIGHT/2)+20, 600, 50, 
                    50, "center", "#fff", PRIMARY_FONT, 1,
                    0, 0,
                    " ",
                    true, true, false,
                    false );
                    

        
        _oButHome = new CGfxButton(CANVAS_WIDTH/2 - 200,CANVAS_HEIGHT/2 + 120,s_oSpriteLibrary.getSprite("but_home"),_oGroup);
        _oButHome.addEventListener(ON_MOUSE_UP,this._onButHome,this);
        
        _oButRestart = new CGfxButton(CANVAS_WIDTH/2 + 200,CANVAS_HEIGHT/2 + 120,s_oSpriteLibrary.getSprite("but_restart"),_oGroup);
        _oButRestart.addEventListener(ON_MOUSE_UP,this._onButRestart,this);
        

        s_oStage.addChild(_oGroup);
    };
    
    this.unload = function(){
        _oBg.on("click",_oListener);
        s_oStage.removeChild(_oGroup);
        _oButHome.unload();
        _oButRestart.unload();
    };
    
    this.show = function(iDiscWinner,iPlayerColor,iScoreTime){
        var iScoreWin = 0;
        if(s_iCurMode === MODE_HUMAN){
            iScoreWin += POINTS_FOR_WIN;
            playSound("win",1,0);
            if(iDiscWinner === DISC_RED){
                _oMsgText.refreshText(TEXT_RED_WINS);
            }else{
                _oMsgText.refreshText(TEXT_YELLOW_WINS);
            }
        }else{
            if(iDiscWinner === iPlayerColor){
                playSound("win",1,0);
                iScoreWin += POINTS_FOR_WIN;
                _oMsgText.refreshText(TEXT_CONGRATS);
            }else{
                playSound("game_over",1,0);
                _oMsgText.refreshText(TEXT_YOU_LOSE);
            }
        }
        
        
        _oScoreTimeText.refreshText(TEXT_BONUS_TIME + ": "+iScoreTime);
        _oScoreWin.refreshText(TEXT_BONUS_WIN + ": " + iScoreWin);
        var iScore = (iScoreTime+iScoreWin);
        _oTotScoreText.refreshText(TEXT_SCORE + " " + iScore);    
        
        _oGroup.visible = true;
        _oGroup.alpha = 0;
        createjs.Tween.get(_oGroup).to({alpha: 1}, 500,createjs.Ease.cubicOut).call(function(){$(s_oMain).trigger("show_interlevel_ad");});
	
        if(iScore>0){
            $(s_oMain).trigger("save_score",iScore);
            $(s_oMain).trigger("share_event",_iScore);
        }
        
        setVolume("soundtrack",1);
    };
    
    this._onButHome = function(){
        _oThis.unload();
        
        $(s_oMain).trigger("end_session");
        
        s_oGame.onExit();
    };
    
    this._onButRestart = function(){
        _oGroup.visible = false;
        
        s_oGame.restart();
    };
    
    _oThis = this;
    this._init();
    
    return this;
}
