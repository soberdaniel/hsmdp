/*! Copyright (c) 2019 Halosee(http://www.halosee.com)
 * 
 * Version: 1.0.0
 */
; (function () {
	var halosee = top.halosee;
	window.halosee = halosee;
	if (halosee)
		return;
	halosee = {
		loadText: '获取表单数据中，请耐心等待...'
	};
	// 是否现代浏览器
	halosee.isModern = function () {
		return window.addEventListener ? true : false;
	}
	// 添加事件监听
	halosee.addListener = function (name, fn) {
		if (!name || name.constructor != String) {
			throw "name could not be empty and must be String.";
		}
		if (!fn || fn.constructor != Function) {
			throw "fn could not be empty and must be Function.";
		}
		var eventMethod = halosee.isModern ? "addEventListener" : "attachEvent",
			eventer = window[eventMethod];

		var match = name.match(/^on(\w+)$/);
		if (match && match.length == 2) {
			name = match[1];
		}
		eventer(halosee.isModern ? name : "on" + name, fn);
	}
	// 发送消息给父页面
	halosee.sendMessage = function (params) {
		halosee.type = params.type;
		// var parent = window.parent;
		var parent = top;
		parent && parent.postMessage(params, window.location.origin);
	}
	localStorage.removeItem("flow.start.fName");
	localStorage.removeItem("flow.start.paused");

	/**
	 * 流程启动-暂停（仅适用于URL流程表单）
	 */
	halosee.pause=function (){
		console.debug("pause")
		localStorage.setItem("flow.start.paused",true);
	}
	/**
	 * 流程启动-运行（仅适用于URL流程表单）
	 */
	halosee.run = function () {
		let fName = localStorage.getItem("flow.start.fName");
		console.debug("run", fName);
		localStorage.removeItem("flow.start.paused");
		halosee.sendMessage({ fName: fName, send: true });
		// pause=true;
	};
	/**
	 * 流程启动-错误 （仅适用于URL流程表单）
	 */
	halosee.error = function (data) {
		console.debug("error", data);
		localStorage.removeItem("flow.start.paused");
		// halosee.sendMessage({ type: "error", data: data });
	};
	// 监听父页面发送过来的message
	halosee.addListener("message", function (e) {
		let oldName = localStorage.getItem("flow.start.fName");
		var type = e.data.fName || e.data || 0;
		if (!oldName && e.data.fName) {
			localStorage.setItem("flow.start.fName", e.data.fName);
		}

		if (type.type == 'run')
			halosee.run();
		if (type.type == 'pause')
			halosee.pause();
		let paused = localStorage.getItem("flow.start.paused");
		halosee.paused = paused;
		if (!type.send)
			halosee.sendMessage({ type: "roger", send: true });
		// if(halosee.type!=='roger')
		// 	// 子页面先回复父页面：收到消息
		if(paused){
			if (type.type == 'error') {
				if (halosee.type !== 'error')
					halosee.error(e.data);
			} else{
				// if(halosee.type!=='cancelTimeout')
				if (!type.send)
				halosee.sendMessage({ type: "cancelTimeout" , send: true});
			}
			return;
		}


		switch (type) {
			case "getHeight":	/*获取页面高度*/
				halosee.getHeight();
				break;
			case "saveData":	/*保存页面数据*/
			case "modifyForm":	/*打开新页面编辑数据*/
			case "printForm":	/*打印*/
			case "validForm":	/*验证数据*/
				halosee.invoke(type,e);
				break;
		}
	});

	// 调用页面定义的方法
	halosee.invoke = function (methodName,e) {
		var r = window[methodName]||window[0][methodName];
		if (!r || !(r.constructor === Function || r.constructor.name === 'Function')) {
			throw "页面未提供方法：" + methodName;
		}
		else {
			if (!halosee.inputData)
				r.apply(this, [e]);
		}
	}

	// 获取页面高度
	halosee.getHeight = function () {
		var height = document.getElementsByTagName("body")[0].scrollHeight,
			params = { type: "height", height: height };
		halosee.sendMessage(params);
	}

	// 监听鼠标滚动事件
	halosee.addListener("wheel", function (e) {
		var params = { type: "wheel", wheelDeltaY: -e.deltaY };
		halosee.sendMessage(params);
	});
	top.halosee = halosee;
	window.halosee = halosee;
	console.debug("初始化halosee",top.halosee)
})();