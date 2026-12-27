import Settings from "./settings.js";
import Players from "./player.js";
import U from "./utilities.js";

export default class {
	constructor(runtime, fx){
		this.fx = fx;			// effecten van V6
		this.mult = 1;			// combo en junglekoorts
		this.geraakt = [];		// fruit dat bij deze worp verdwijnt
		this.grid = [];
		this.activeBlocks = [];
		this.player = null;
		this.rn = runtime;
		this.pause = false;

		// ------------------------------------------------------------------------
		// TICK
		// ------------------------------------------------------------------------

		// Tick работает только на текущем layout.
		// При выходе с layout автоматически отключается.
		this.tickHandler = () => this.tick();
		this.stopTick = U.addLayoutTick(this.tickHandler, this.rn);		


		// ------------------------------------------------------------------------
		// OBJECTS
		// ------------------------------------------------------------------------

		this.timerBar = this.rn.objects.sTimer.getFirstInstance();
		this.timerTexts = U.pickFilter("Text", { type: "time" });

		// ------------------------------------------------------------------------
		// TIMER
		// ------------------------------------------------------------------------

		// Полная длительность уровня в секундах
		this.duration = Math.max(
			0,
			Number(this.rn.globalVars.TIME_PER_LEVEL) || 0
		);

		// Оставшееся время
		this.remainingTime = this.duration;

		// Последняя отображённая секунда.
		// Нужна, чтобы не обновлять Text 		
		
		this.id_counter = 0;

		this.startAnimation();
	}
	
	generateGrid(){
	
		for(let i = 0; i < Settings.gridHeight[Settings.players-1]; i++){
			this.grid.push([]);
			for(let j = 0; j < Settings.gridWidth[Settings.players-1]; j++){
				this.grid[i].push(this.solo_element(Settings.players-1));
				this.createElements(j, i, this.grid[i][j].type, this.grid[i][j].id, this.grid[i][j].bonus);
			}
		}
		

	}
	
	
	// Create one element here
	solo_element(player){
	
		let bonus = Math.floor(Math.random() * 100) < Settings.bonus_prob ? true : false;
	
		let elem = {
			id: this.id_counter,
			type: this.getRandomElement(bonus),
			bonus: bonus,
			player: player
		}
		
		this.id_counter++;
		
		return elem;
	}
	
	
	getRandomElement(bonus){
		if(bonus)
			return Math.floor(Math.random() * (8 - 0) ) + 0;
		else
			return Math.floor(Math.random() * (7 - 1) ) + 1;
	}
	
	createElements(nx, ny, fr, id, bonus){
		rn.callFunction("createBlock", nx, ny, fr, this.player, id, bonus);
	}
	
	// **********************
	// CHECKING>
	// **********************
	// activeBlock[X, Y, FRAME, checked]
	firstElem(id, player){
	
		if(this.pause || this.remainingTime === 0) return;

		// Blok kan net verdwenen zijn
		const plek = this.get_id(id);
		if(!plek) return;
		
		this.pause = true;
		
		this.rn.callFunction("delays", 0.3).then( ()=>{  

			this.pause = false;

		}  );  
		
	
		// Ligt er een bananenschil op, dan gaat alleen die weg
		if(this.fx.schilWeg(player, id)) return;

		let nx = plek[0];
		let ny = plek[1];
		
		let fr = this.grid[ny][nx].type;
		let bonus = this.grid[ny][nx].bonus;

		const blok = this.fx.blok(player, id);
		this.mult = this.fx.worp(player, blok ? blok.x : 960, blok ? blok.y : 540);
		this.isBonus = bonus;
		
		if(!bonus)
		{		
			this.toonSoort = fr;
			this.activeBlocks.push([nx, ny,this.grid[ny][nx].type, null]);				
			this.checkToLines(nx, ny, fr, player);
			
		}else{
			
			switch(fr)
			{
			
				case 0 : 
				case 1 :
				case 2 :
				case 3 :
				case 4 :
				case 5 :
				{
					this.fx.toon(fr + 1, 5);
					this.bomb(fr, player, id);
					break;
				}
				case 6 : 
				{
					this.fx.ladder();
					this.remove_horizontal(ny, player);
					break;				
				}
				case 7 : 
				{
					this.fx.ladder();
					this.remove_vertical(nx, player);
					break;									
				}
				
				
			}
			
		}
		

	}
	
	// Haalt een blok weg en onthoudt plek en soort voor de effecten
	verwijder(id, player, points){
		const b = this.fx.blok(player, id);
		if(b)
			this.geraakt.push({ x: b.x, y: b.y, soort: b.animationName == "bonus" ? b.animationFrame + 1 : b.animationFrame });
		this.rn.callFunction("deleteElement", id, player, points);
	}

	// Gouden fruit geraakt: een paar gewone vruchten worden bonusblokken die van boven invallen
	bonusRegen(aantal){
		const gewoon = [];
		this.grid.forEach((rij, y) => rij.forEach((e, x) => { if(e && !e.bonus) gewoon.push([x, y]); }));
		U.shuffle(gewoon);
		for(const [x, y] of gewoon.slice(0, aantal)){
			const oud = this.fx.blok(this.player, this.grid[y][x].id);
			if(oud) oud.destroy();
			const e = { id: this.id_counter++, type: this.getRandomElement(true), bonus: true, player: this.player };
			this.grid[y][x] = e;
			this.rn.callFunction("createBlock", x, y, e.type, this.player, e.id, true);
		}
	}

	addScore(player, points){
		// Alle effecten van deze worp in een keer
		this.fx.groep(player, this.geraakt, this.isBonus);
		this.geraakt = [];

		if(points <= 0) return;

		const previousScore = Players.score[player];
		const nextScore = previousScore + points;
		Players.score[player] = nextScore;

		// Game2p uses Text for the visible score, while Game1p uses font_score.
		const scoreTexts = [
			U.pick("Text", {type: "s" + player}),
			U.pick("font_score", {type: "score" + player})
		].filter((item, index, items) => item && items.indexOf(item) === index);

		if(scoreTexts.length === 0){
			this.rn.callFunction("updateScore", player, nextScore);
			return;
		}

		for(const text of scoreTexts){
			// Vanaf zes cijfers kleiner, zodat de score in het vak past
			if(text.sizePt){
				this.scoreMaat ??= text.sizePt;
				text.sizePt = this.scoreMaat * Math.min(1, 5 / String(nextScore).length);
			}
			new U.NumsAnimator(text, previousScore, nextScore, 0.5);
		}
	}
	
	
	remove_horizontal(ny, player, id){
	
	
		const pointsPerBlock = Settings.gridWidth[Settings.players-1] * 20 * this.mult;
		let destroyedCount = 0;
	
		for(let j = 0; j < this.grid[ny].length;j++){
		
		
					this.verwijder(this.grid[ ny ][ j ].id, player, pointsPerBlock );
					this.rn.callFunction("make_white",  this.grid[ ny ][ j ].id, player);
					this.grid[ny][j] = null;								
					destroyedCount++;
				
		}

		this.addScore(player, destroyedCount * pointsPerBlock);
		
		this.rn.callFunction("create_horizontal_wave", ny, player);
		
		
		this.rn.callFunction("delays", 0.1).then( ()=>{  

			this.fall_down(player);
			this.createNewElements(player);	

		}  );  		
	
	
	}
	
	
	
	remove_vertical(nx, player){
	
		const pointsPerBlock = Settings.gridHeight[Settings.players-1] * 20 * this.mult;
		let destroyedCount = 0;
	
		for(let j = 0; j < this.grid.length;j++){
		
		
					this.verwijder(this.grid[ j ][ nx ].id, player, pointsPerBlock );
					this.rn.callFunction("make_white",  this.grid[ j ][ nx ].id, player);
					this.grid[j][nx] = null;								
					destroyedCount++;
				
		}

		this.addScore(player, destroyedCount * pointsPerBlock);
		
		this.rn.callFunction("create_vertical_wave", nx, player);
				
		this.rn.callFunction("delays", 0.1).then( ()=>{  

			this.fall_down(player);
			this.createNewElements(player);	

		}  );  	
	
	}
	
	
	
	
	bomb(frame, player, id){
	
		let bombed_count = [];
		let pointsPerBlock = 0;
		
		for(let i = 0; i < this.grid.length;i++)
			for(let j = 0; j < this.grid[i].length;j++)
			{
			
				if(!this.grid[i][j].bonus && this.grid[i][j].type == frame+1){
				
					const sOb = this.rn.objects.blocks.getAllInstances().find(item=>item.instVars.id == this.grid[ i ][ j ].id && item.instVars.player == player);
					this.rn.callFunction("shock_wave", id, sOb.x, sOb.y, player);
					this.rn.callFunction("make_white", sOb.instVars.id, player);
					bombed_count.push(sOb.instVars.id);				
					
					//rn.callFunction("deleteElement", this.grid[ i ][ j ].id, player, 100 );
					this.grid[i][j] = null;								
				}
				
				if(this.grid[i][j] != null && this.grid[i][j].bonus && this.grid[i][j].type == frame){
					
					const sOb = this.rn.objects.blocks.getAllInstances().find(item=>item.instVars.id == this.grid[ i ][ j ].id && item.instVars.player == player);
					this.rn.callFunction("shock_wave", id, sOb.x, sOb.y, player);
					this.rn.callFunction("make_white", sOb.instVars.id, player);
					bombed_count.push(sOb.instVars.id);
					
					//rn.callFunction("deleteElement", this.grid[ i ][ j ].id, player, 100 );
					this.grid[i][j] = null;								
				}				
			
			
			}
			
			pointsPerBlock = bombed_count.length * 20 * this.mult;

			// Show the per-block award, then add the complete bomb award once.
			for(let i = 0; i < bombed_count.length; i++){
				this.verwijder(bombed_count[i], player, pointsPerBlock );
			}

			this.addScore(player, bombed_count.length * pointsPerBlock);
			
			
			this.rn.callFunction("delays", 0.1).then( ()=>{  
			
				
				this.fall_down(player);
				this.createNewElements(player);	
				
				
			}  );  
			
			
	}
	
	
	async checkToLines(nx, ny, fr, player){
			
		let aFrame = fr;
			// Checking sides				
			// Top
			if(ny - 1 >= 0 && this.grid[ny-1][nx].type == aFrame && !this.grid[ny-1][nx].bonus)
				if(!this.checkToSame([ nx, ny-1,this.grid[ny-1][nx].type  ]))
					this.activeBlocks.push([nx, ny-1,this.grid[ny-1][nx].type, null]);
							
			// Bot	
			if(ny + 1 <= Settings.gridHeight[Settings.players-1]-1 && this.grid[ny+1][nx].type  == aFrame && !this.grid[ny+1][nx].bonus)
				if(!this.checkToSame([nx, ny+1,this.grid[ny+1][nx].type ]))
					this.activeBlocks.push([nx, ny+1,this.grid[ny+1][nx].type , null]);		

			// Right	
			if(nx + 1 <= Settings.gridWidth[Settings.players-1]-1 && this.grid[ny][nx+1].type  == aFrame && !this.grid[ny][nx+1].bonus)
				if(!this.checkToSame([nx+1, ny,this.grid[ny][nx+1].type ]))
					this.activeBlocks.push([nx+1, ny,this.grid[ny][nx+1].type , null]);
				
			// Left	
			if(nx - 1 >= 0 && this.grid[ny][nx-1].type  == aFrame && !this.grid[ny][nx-1].bonus)
				if(!this.checkToSame([nx-1, ny,this.grid[ny][nx-1].type ]))
					this.activeBlocks.push([nx-1, ny,this.grid[ny][nx-1].type , null]);					
					
		
		// Here is if we have new blocks - ckeck again
		for(let i = 0; i < this.activeBlocks.length; i++){	
			if(this.activeBlocks[i][3] == null){
				this.activeBlocks[i][3] = 1;
				this.checkToLines(this.activeBlocks[i][0], this.activeBlocks[i][1], this.activeBlocks[i][2], player);
				return;
			}				
		}
		
		// Clear dublicates
		this.clearDublecates();
			
		//console.log(this.activeBlocks);
		
		// Delete current elements
		const pointsPerBlock = (100 + this.activeBlocks.length * 20) * this.mult;
		this.fx.toon(this.toonSoort, this.activeBlocks.length);
		let destroyedCount = 0;
		for(let i = 0; i < this.activeBlocks.length; i++){	
		
			//console.log( this.activeBlocks[i][0] + "|" + this.activeBlocks[i][1] + "|" + this.activeBlocks[i][2]);
			//console.log( "_____________________" );
			
			if(this.grid[this.activeBlocks[i][1]][this.activeBlocks[i][0]] != null){
			
				this.verwijder(this.grid[ this.activeBlocks[i][1] ][ this.activeBlocks[i][0] ].id, player, pointsPerBlock );
				this.grid[this.activeBlocks[i][1]][this.activeBlocks[i][0]] = null;
				destroyedCount++;
			}
			
			
			
			
			//rn.callFunction("deleteElement", this.activeBlocks[i][0],  this.activeBlocks[i][1], player);
		}

		this.addScore(player, destroyedCount * pointsPerBlock);
		
		// Clear
		this.activeBlocks = [];
				
		//console.log(Players);
				
		// Create new if needed		
		if(Settings.mode != "one"){
			let self = this;
			
			this.rn.callFunction("delays", 0.1).then( ()=>{  
			
				
				this.fall_down(player);
				this.createNewElements(player);	
				
				
			}  );   
			
		}
		
	}
	
	
	get_id(id){
	
		let element = null; 
		
		for(let i = 0; i < Settings.gridWidth[Settings.players-1]; i++){
			for(let j = 0; j < Settings.gridHeight[Settings.players-1]; j++){
			
				if( this.grid[j][i] && this.grid[j][i].id == id ){
					return [i,j];
					break;
				}	
			}

		}
		

	}
	
	
	// Fall down of the fruits!
	fall_down(player){
	
		// Get max 
		let max_height = Settings.gridHeight[Settings.players-1];
		let max_width  = Settings.gridWidth[Settings.players-1];
		
		// Check everything at BOTTOM
		for(let i = max_height-1; i >= 0; i--){
			for(let j = 0; j < max_width; j++){
			
				// IF one element is null
				if(this.grid[i][j] == null)
				{
				
				
				
					// Find at top any fruit
					for(let k = i; k >= 0; k--)
					{
						if(this.grid[k][j] != null)
						{
						
							this.rn.callFunction("fall", j, i, player,  this.grid[k][j].id);
							
							// Move this fruit at the bottom
							this.grid[i][j] = this.grid[k][j];
							this.grid[k][j] = null;
							
							
							break;
						
						}
					}
					
					
					
					
				}
				
			}
			
			
		}
		
	
	}
	
	
	stabilization(){
	
		for(let i = 0; i < Settings.gridHeight[Settings.players-1]; i++){
			for(let j = 0; j < Settings.gridWidth[Settings.players-1]; j++){	
				if(this.grid[i][j] != null){
					this.rn.callFunction("stabilization", j,i, 0, this.grid[i][j].id);
					//this.rn.callFunction("stabilization", j,i, 1, this.grid[i][j].id);
					//this.rn.callFunction("stabilization", j,i, 0, this.grid[i][j].id);
				}
			}
			
		}	
	
	}
	
	createNewElements(player){
	
		for(let i = 0; i < Settings.gridHeight[Settings.players-1]; i++){
			for(let j = 0; j < Settings.gridWidth[Settings.players-1]; j++){
			
			
				if(this.grid[i][j] == null){
				
					this.grid[i][j] = this.solo_element(player);
					rn.callFunction("createBlock", j, i, this.grid[i][j].type, player, this.grid[i][j].id, this.grid[i][j].bonus);
				//this.createElements(j, i, this.grid[i][j].type, this.grid[i][j].id);
				
				
					//this.grid[i][j] = this.getRandomElement();
					//this.createElements(j, i, this.grid[i][j].type, this.grid[i][j].id);
				}


			}
		}	
	}
	
	
	checkToSame(same){
		for(let i = 0; i < this.activeBlocks.length-1; i++){
			if(this.activeBlocks[i][0] == same[0] &&
			   this.activeBlocks[i][1] == same[1] &&
			   this.activeBlocks[i][2] == same[2])
				return true;
		}
		
		return false;
	}
	
	clearDublecates(){
		for(let i = 0; i < this.activeBlocks.length-1; i++){
			for(let j = 0; j < this.activeBlocks.length-1; j++){
				if(i != j)
					if(this.activeBlocks[i][0] == this.activeBlocks[j][0] && 
						this.activeBlocks[i][1] == this.activeBlocks[j][1] && 
						this.activeBlocks[i][2] == this.activeBlocks[j][2])
					this.activeBlocks.splice(i, 1);
			}
		}
	}


	// =============================================================================
	// MARK: TIMER
	// =============================================================================

	// Вызывается каждый tick.
	// Уменьшает оставшееся время и обновляет текст таймера.
	tick() {
		this.remainingTime = Math.max(
			0,
			this.remainingTime - this.rn.dt
		);

		this.updateTimerText();

		// Таймер закончился — tick больше не нужен.
		if (this.remainingTime === 0)
			this.stopTick();
	}


	// Обновляет все тексты с type = "gameTime".
	// force = true принудительно обновляет текст.
	updateTimerText(force = false) {
		// ceil позволяет показывать 01:00 всю первую секунду отсчёта.
		const second = Math.ceil(this.remainingTime);

		// Если секунда не поменялась — ничего не обновляем.
		if (!force && second === this.displayedSecond) return;

		this.displayedSecond = second;

		const value = U.formatTime(second);

		for (const text of this.timerTexts)
			text.text = value;
	}


	// Запускает визуальную анимацию таймера.
	async startAnimation() {
		if (this.timerBar)
			this.timerBar.behaviors.Tween.startTween(
				"width",
				0,
				this.duration,
				"linear"
			);
	}
	

	
}