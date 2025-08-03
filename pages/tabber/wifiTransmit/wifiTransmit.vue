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
	</view>
</template>
<script>
	export default {
		data() {
			return {
				title: 'textarea',
				sendText: '',
				receivedText: ''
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
</style>