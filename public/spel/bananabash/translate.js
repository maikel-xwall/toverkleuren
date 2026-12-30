// Инструкции к арабскому
// ---------------------
// РАБОТА С КНОПКОЙ
// ---------------------
// 1. Выбрать кнопку MoreGames
// 2. Дублировать кадр и отразить
// 3. Сначала добавить в иерархию заголовок
// 4. Потом добавить в иерархию второй текст

// Оптимальные настройки по шрифту: 
//		заголовок: 		24px, 
//		второй текст: 	17px
// 		размер: 		360 x 64
// ВАЖНО: отступ уже настроен, но если в другой игре смещен, то отступ текста от 4 квадратов должен быть
// таким же как у 4 квадтратов до края кнопки

// Решено выбрать такие шрифты для арабского как: Tajawal bold, extrabold, medium

// ---------------------
// РАБОТА С ТЕКСТОМ
// ---------------------
// Теперь в тексте надо создать переменную (int) с названием title_level
// Эта переменная будет работать только с арабским языком. Всего у неё есть 3 значения:
// 0 - Обычный текст
// 1 - жирный текст
// 2 - Самый толстый (на заголовки лаяутов обычно и числа в конце игры)

// ЗАМЕТКА: Важно смотреть на точки над арабскими словами. Иногда они обрезаны, а значит текст надо сделать выше



export default class {
	constructor(runtime) {
		this.rn = runtime;
		this.langs = [];

		console.log("Lang file connected...");
		this.isReady = this.loadLangs();
	}

	async loadLangs() {
		this.langs.push(await this.createList());
		this.lang = this.langs[0]["LANG"];
		console.log("Lang is", this.lang);
	}

	async createList() {
		let test = await this.loadFiles("./translate.xml");

		const parser = new DOMParser();
		const xmlDoc = parser.parseFromString(test, "text/xml");

		const stringNodes = xmlDoc.getElementsByTagName("string");
		const result = {};

		for (let i = 0; i < stringNodes.length; i++) {
			const node = stringNodes[i];
			const name = node.getAttribute("name");
			const value = node.textContent;

			result[name] = value;
		}

		return result;
	}

	async loadFiles(fileName) {
		const textFileUrl = await this.rn.assets.getProjectFileUrl(fileName);
		const response = await fetch(textFileUrl);
		const fetchedText = await response.text();

		return fetchedText;
	}

	updateText(t) {
		if (t == null || t.text == "" || t.instVars.types == "") return;

		if (t.instVars.types in this.langs[0]) t.text = this.langs[0][t.instVars.types];

		// Arabic check
		this.checkArabic(t);
	}

	checkArabic(t){		
		if(this.lang == "AR"){
			const mg = this.rn.objects.MoreGames.getFirstInstance();
			if(mg != null && mg != undefined && mg.animationFrame == 0){
				mg.animationFrame = 1;

				// Get childs text
				const t1 = mg.getChildAt(0);
				const t2 = mg.getChildAt(1);

				// Arabic text settings
				t1.textDirection = "rtl";
				t2.textDirection = "rtl";

				t1.horizontalAlign  = "right";
				t2.horizontalAlign  = "right";

				t1.x -= 90;
				t2.x -= 90;
				t1.y += 4;
				t2.y += 4;

				// Change font
				t1.fontFace = "Tajawal-ExtraBold";
				t2.fontFace = "Tajawal-Medium";
			}

			if(t.instVars.title_level == 0)
				t.fontFace = "Tajawal-Medium";
			if(t.instVars.title_level == 1)
				t.fontFace = "Tajawal-ExtraBold";
			if(t.instVars.title_level == 2)
				t.fontFace = "Tajawal-ExtraBold";								
		}
	}

	getTranslate(type) {
		if (this.langs[0][type] != null) return this.langs[0][type].toString();
		else return "";
	}
}
