<template>
	<view>
		<view class="uni-title uni-common-pl">发送区</view>
		<view class="textarea-wrapper">
			<view class="textarea-container">
				<textarea class="textarea" :value="sendText" @input="bindTextAreaInput" placeholder-style="color:#FFF" placeholder="占位符字体是红色的"></textarea>
			</view>
			<button class="textarea_btn" @click="handleSend">提交</button>
		</view>
		
		<!-- 新增用于显示发送数据的textarea -->
		<view class="uni-title uni-common-pl">接收区</view>
		<view class="textarea-wrapper">
			<textarea class="textarea" :value="receivedText" readonly placeholder-style="color:#FFF" placeholder="发送的数据将显示在这里"></textarea>
		</view>

		<!-- 新增局域网广播按钮 -->
		<view class="broadcast-section">
			<button class="broadcast-btn" @click="broadcastMessage">广播信息</button>
			<button class="server-btn" @click="startServer" v-if="!isServerRunning">启动服务端</button>
			<button class="server-btn" @click="stopServer" v-else>停止服务端</button>
		</view>

		<!-- 新增局域网接收区 -->
		<view class="uni-title uni-common-pl">局域网接收区</view>
		<view class="textarea-wrapper">
			<textarea class="textarea" :value="localNetworkReceivedText" readonly placeholder-style="color:#FFF" placeholder="局域网接收到的数据将显示在这里"></textarea>
		</view>
		
		<!-- 新增连接控制区 -->
		<view class="connection-section">
			<input v-model="targetIp" placeholder="输入目标IP地址" />
			<button @click="connectToServer">连接设备</button>
			<button @click="disconnect">断开连接</button>
		</view>
	</view>
</template>
<script>
	export default {
		data() {
			return {
				title: 'textarea',
				sendText: '',
				receivedText: '',
				localNetworkReceivedText: '', // 新增局域网接收数据显示
				targetIp: '',
				isServerRunning: false,
				socketConnection: null,
				// 新增端口配置
				SERVER_PORT: 8888
			}
		},
		
		methods: {
			bindTextAreaInput: function (e) {
				this.sendText = e.detail.value;
			},
			handleSend: function () {
				// 获取用户信息
				const userInfo = uni.getStorageSync('userInfo') || {};
				const userName = userInfo.name || '未知用户';
				const userRole = userInfo.identity || '未知身份';
				
				// 构造发送包
				const sendPackage = {
					userName: userName,
					userRole: userRole,
					message: this.sendText,
					timestamp: new Date().toISOString()
				};
				
				// 显示在接收区
				this.receivedText = JSON.stringify(sendPackage, null, 2);
				
				console.log('发送的数据包：', sendPackage);
			},
			// 新增广播消息方法
			broadcastMessage: function() {
				// 获取用户信息
				const userInfo = uni.getStorageSync('userInfo') || {};
				const userName = userInfo.name || '未知用户';
				const userRole = userInfo.identity || '未知身份';
				
				// 构造发送包
				const sendPackage = {
					userName: userName,
					userRole: userRole,
					message: this.sendText,
					timestamp: new Date().toISOString()
				};
				
				// 显示在接收区
				this.receivedText = JSON.stringify(sendPackage, null, 2);
				
				// 在局域网接收区也显示发送的内容
				const broadcastInfo = {
					type: 'broadcast',
					from: '本机',
					data: sendPackage
				};
				this.localNetworkReceivedText = JSON.stringify(broadcastInfo, null, 2);
				
				console.log('广播的数据包：', sendPackage);
				
				// 调用原生插件进行广播
				//#ifdef APP-PLUS
				try {
					const plug = uni.requireNativePlugin('NetworkPlugin');
					plug.broadcastData(JSON.stringify(sendPackage), this.SERVER_PORT);
					uni.showToast({
						title: '已广播信息',
						icon: 'success'
					});
				} catch (e) {
					console.error('广播失败:', e);
					uni.showToast({
						title: '广播失败: ' + e.message,
						icon: 'none'
					});
				}
				//#endif
				
				//#ifndef APP-PLUS
				uni.showToast({
					title: '广播功能仅在App中可用',
					icon: 'none'
				});
				//#endif
			},
			
			// 启动服务端
			startServer: function() {
				//#ifdef APP-PLUS
				try {
					const plug = uni.requireNativePlugin('NetworkPlugin');
					
					// 设置数据接收监听器
					plug.setDataReceivedListener((result) => {
						try {
							const data = JSON.parse(result.data);
							const receivedData = {
								type: 'received',
								from: result.fromIp,
								data: data
							};
							this.localNetworkReceivedText = JSON.stringify(receivedData, null, 2);
						} catch (e) {
							console.error('解析接收数据失败:', e);
						}
					});
					
					// 设置服务端状态监听器
					plug.setServerStatusListener((result) => {
						if (result.event === 'started') {
							this.isServerRunning = true;
							uni.showToast({
								title: '服务端已启动，端口:' + result.port,
								icon: 'success'
							});
						} else if (result.event === 'stopped') {
							this.isServerRunning = false;
							uni.showToast({
								title: '服务端已停止',
								icon: 'none'
							});
						} else if (result.event === 'clientConnected') {
							uni.showToast({
								title: '客户端已连接: ' + result.ip,
								icon: 'none'
							});
						}
					});
					
					// 启动服务端
					plug.startServer(this.SERVER_PORT);
				} catch (e) {
					console.error('启动服务端失败:', e);
					uni.showToast({
						title: '启动服务端失败: ' + e.message,
						icon: 'none'
					});
				}
				//#endif
				
				//#ifndef APP-PLUS
				// 模拟接收数据
				this.isServerRunning = true;
				uni.showToast({
					title: '服务端已启动',
					icon: 'success'
				});
				
				setTimeout(() => {
					const receivedData = {
						type: 'received',
						from: '192.168.1.101',
						data: {
							userName: '测试用户',
							userRole: '老师',
							message: '这是一条测试消息',
							timestamp: new Date().toISOString()
						}
					};
					this.localNetworkReceivedText = JSON.stringify(receivedData, null, 2);
				}, 2000);
				//#endif
			},
			
			// 停止服务端
			stopServer: function() {
				//#ifdef APP-PLUS
				try {
					const plug = uni.requireNativePlugin('NetworkPlugin');
					plug.stopServer();
				} catch (e) {
					console.error('停止服务端失败:', e);
				}
				//#endif
				
				//#ifndef APP-PLUS
				this.isServerRunning = false;
				uni.showToast({
					title: '服务端已停止',
					icon: 'none'
				});
				//#endif
			},
			
			// 连接到其他设备
			connectToServer: function() {
				if (!this.targetIp) {
					uni.showToast({
						title: '请输入目标IP',
						icon: 'none'
					});
					return;
				}
				
				//#ifdef APP-PLUS
				try {
					const plug = uni.requireNativePlugin('NetworkPlugin');
					plug.connectToServer(this.targetIp, this.SERVER_PORT);
					
					uni.showToast({
						title: `正在连接到 ${this.targetIp}`,
						icon: 'none'
					});
				} catch (e) {
					console.error('连接失败:', e);
					uni.showToast({
						title: '连接失败: ' + e.message,
						icon: 'none'
					});
				}
				//#endif
				
				//#ifndef APP-PLUS
				uni.showToast({
					title: `正在连接到 ${this.targetIp}`,
					icon: 'none'
				});
				
				// 模拟连接成功并接收数据
				setTimeout(() => {
					const receivedData = {
						type: 'connected',
						from: this.targetIp,
						data: {
							userName: '远程用户',
							userRole: '学生',
							message: '连接成功',
							timestamp: new Date().toISOString()
						}
					};
					this.localNetworkReceivedText = JSON.stringify(receivedData, null, 2);
				}, 1500);
				//#endif
			},
			
			// 断开连接
			disconnect: function() {
				//#ifdef APP-PLUS
				try {
					const plug = uni.requireNativePlugin('NetworkPlugin');
					plug.disconnect();
				} catch (e) {
					console.error('断开连接失败:', e);
				}
				//#endif
				
				this.socketConnection = null;
				uni.showToast({
					title: '连接已断开',
					icon: 'none'
				});
			}
		},
		
		// 页面卸载时停止服务端
		onUnload: function() {
			if (this.isServerRunning) {
				this.stopServer();
			}
		}
	}
</script>

<style>
	.textarea-wrapper {
		position: relative;
		width: 99%;
		margin-bottom: 20px;
	}
	
	.textarea-container {
		position: relative;
		width: 99%;
	}
	
	.textarea_btn{
		margin-top: 10px;
		position: absolute;
		right: 0;
		bottom: 0;
		padding: 5px 10px;
		background-color: green; /* 默认背景色为绿色 */
		color: #fff;
		border: none;
		cursor: pointer;
		z-index: 10; /* 确保按钮在textarea上方 */
		transition: background-color 0.2s; /* 添加过渡效果 */
	}
	
	.textarea_btn:active {
		background-color: #666; /* 点击时变为灰色 */
	}
	
	.textarea{
		width: 100%;
		overflow: auto;
		word-break: break-all;
		border: 4px double rosybrown;
		background-color: aliceblue;
		box-sizing: border-box;
		min-height: 100px; /* 确保textarea有一定高度 */
	}
	
	/* 新增广播按钮样式 */
	.broadcast-section {
		text-align: center;
		margin: 20px 0;
		display: flex;
		justify-content: center;
		gap: 10px;
	}
	
	.broadcast-btn, .server-btn {
		background-color: #007AFF;
		color: white;
		border: none;
		padding: 12px 24px;
		border-radius: 6px;
		font-size: 16px;
	}
	
	.connection-section {
		display: flex;
		flex-direction: column;
		padding: 15px;
		gap: 10px;
	}
	
	.connection-section input {
		border: 1px solid #ccc;
		padding: 10px;
		border-radius: 4px;
	}
	
	.connection-section button {
		background-color: #007AFF;
		color: white;
		border: none;
		padding: 12px;
		border-radius: 6px;
		font-size: 16px;
		margin: 5px 0;
	}
</style>