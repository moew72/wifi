<template>
	<view>
		<!-- 好友列表 -->
		<view class="friends-list">
			<view class="friend-item" v-for="(friend, index) in friends" :key="index">
				<view class="friend-info">
					<text class="friend-name">{{ friend.name }}</text>
					<text class="friend-position">{{ friend.position }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				// 好友列表数据，包含一个测试项
				friends: [
					{
						name: '张三',
						position: '老师'
					}
				]
			}
		},
		methods: {
			
		}
	}
</script>

<style>
	.friends-list {
		margin: 20px;
	}

	.friend-item {
		padding: 15px;
		border-bottom: 1px solid #eee;
		display: flex;
		align-items: center;
	}

	.friend-info {
		flex: 1;
	}

	.friend-name {
		font-size: 16px;
		font-weight: bold;
		color: #333;
	}

	.friend-position {
		font-size: 14px;
		color: #666;
		margin-top: 5px;
		display: block;
	}
</style>