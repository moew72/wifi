<template>
	<view>
		<!-- 表单提交后显示用户信息 -->
		<view v-if="submitted" class="user-info">
			<view class="info-item">
				<label>姓名：</label>
				<text>{{ userInfo.name }}</text>
			</view>
			<view class="info-item">
				<label>身份：</label>
				<text>{{ userInfo.identity }}</text>
			</view>
			<view class="form-item">
				<button @click="editInfo">重新编辑</button>
			</view>
		</view>
		
		<!-- 表单 -->
		<form v-else @submit="formSubmit" @reset="formReset">
			<view class="form-item">
				<label>姓名：</label>
				<input type="text" name="name" placeholder="请输入姓名" />
			</view>
			
			<view class="form-item">
				<label>身份：</label>
				<picker mode="multiSelector" name="identity" :range="identityOptions" @change="bindPickerChange">
					<view class="picker">
						{{ getSelectedIdentity() }}
					</view>
				</picker>
			</view>
			
			<view class="uni-btn-v">
				<button form-type="submit">提交</button>
				<button type="default" form-type="reset">重置</button>
			</view>
		</form>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				identityOptions: [
					['校长', '主任', '老师', '学生']
				],
				selectedIdentityIndex: [0],
				// 添加 submitted 状态和 userInfo 数据
				submitted: false,
				userInfo: {
					name: '',
					identity: ''
				}
			}
		},
		methods: {
			bindPickerChange(e) {
				this.selectedIdentityIndex = e.detail.value;
			},
			getSelectedIdentity() {
				return this.identityOptions[0][this.selectedIdentityIndex[0]] || '请选择身份';
			},
			formSubmit: function(e) {
				console.log('form发生了submit事件，携带数据为：' + JSON.stringify(e.detail.value))
				var formdata = e.detail.value
				
				// 检查必填项
				if (!formdata.name) {
					uni.showModal({
						content: '请输入姓名',
						showCancel: false
					});
					return;
				}
				
				if (!formdata.identity) {
					uni.showModal({
						content: '请选择身份',
						showCancel: false
					});
					return;
				}
				
				// 保存用户信息并设置提交状态
				this.userInfo.name = formdata.name;
				this.userInfo.identity = this.getSelectedIdentity();
				this.submitted = true;
				
				// 保存用户信息到本地存储
				uni.setStorageSync('userInfo', this.userInfo);
				
				uni.showModal({
					content: '表单数据内容：' + JSON.stringify(formdata),
					showCancel: false
				});
			},
			formReset: function(e) {
				console.log('清空数据')
				this.selectedIdentityIndex = [0];
			},
			// 添加重新编辑方法
			editInfo() {
				this.submitted = false;
			}
		}
	}
</script>

<style>
	.form-item {
		margin: 20px;
		padding: 10px;
		border-bottom: 1px solid #eee;
	}
	
	label {
		display: inline-block;
		width: 60px;
		font-weight: bold;
	}
	
	input, .picker {
		flex: 1;
		padding: 8px;
		border: 1px solid #ddd;
		border-radius: 4px;
	}
	
	button {
		width: 100%;
		background-color: #007AFF;
		color: white;
		border: none;
		padding: 12px;
		border-radius: 4px;
	}
	
	/* 添加用户信息显示样式 */
	.user-info {
		margin: 20px;
		padding: 20px;
		border: 1px solid #eee;
		border-radius: 8px;
		background-color: #f9f9f9;
	}
	
	.info-item {
		margin: 15px 0;
		padding: 10px;
		border-bottom: 1px solid #eee;
	}
	
	.info-item label {
		font-weight: bold;
		color: #333;
	}
	
	.info-item text {
		margin-left: 10px;
		font-size: 16px;
		color: #666;
	}
	
	.uni-btn-v {
		padding: 0 20px;
	}
	
	.uni-btn-v button {
		margin: 10px 0;
	}
</style>