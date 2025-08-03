<template>
	<view class="container">
		<view class="header">
			<h2>WiFi设备搜索</h2>
			<view class="user-info" v-if="userInfo.name">
				<text class="user-text">用户: {{ userInfo.name }} ({{ userInfo.identity }})</text>
				<text class="ip-text">本机IP: {{ localIp || '获取失败' }}</text>
				<text class="ip-text" v-if="localNetworkIp">局域网IP: {{ localNetworkIp }}</text>
				<!-- 添加显示主机IP（路由器IP） -->
				<text class="ip-text" v-if="gatewayIp">主机IP: {{ gatewayIp }}</text>
				<!-- 添加显示宿主机IP -->
				<text class="ip-text" v-if="hostIp">局域网宿主机IP: {{ hostIp }}</text>
				<!-- 添加显示是否为主机 -->
				<text class="ip-text" :class="isHost ? 'host-true' : 'host-false'">
					{{ isHost ? '✓ 本设备是局域网主机' : '✗ 本设备不是局域网主机' }}
				</text>
			</view>
			<view class="search-section">
				<button @click="startSearch" :disabled="searching">{{ searching ? '搜索中...' : '搜索设备' }}</button>
			</view>
		</view>
		
		<view class="device-list" v-if="devices.length > 0">
			<h3>发现的设备 ({{ devices.length }}台)</h3>
			<view class="device-item" v-for="(device, index) in devices" :key="index">
				<view class="device-info">
					<text class="device-name">{{ device.name || '未知设备' }}</text>
					<text class="device-ip">{{ device.ip }}</text>
				</view>
				<view class="device-status">
					<text :class="['status', device.online ? 'online' : 'offline']">
						{{ device.online ? '在线' : '离线' }}
					</text>
				</view>
			</view>
		</view>
		
		<view class="empty-state" v-else>
			<text v-if="!searching">点击上方按钮搜索同WiFi下的设备</text>
			<text v-else>正在搜索设备中...</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				devices: [
					// 添加测试项以检验列表是否正常
					{
						name: '测试设备',
						ip: '192.168.1.100',
						online: true
					}
				],
				searching: false,
				localIp: '',
				// 添加局域网IP数据
				localNetworkIp: '',
				// 添加网关IP数据
				gatewayIp: '',
				// 添加宿主机IP数据
				hostIp: '',
				// 添加是否为主机的标识
				isHost: false,
				userInfo: {
					name: '',
					identity: ''
				}
			}
		},
		methods: {
			startSearch() {
				this.searching = true;
				// 保留测试设备，清空其他设备
				this.devices = [
					{
						name: '测试设备',
						ip: '192.168.1.100',
						online: true
					}
				];
				
				// 获取本机IP和用户信息
				const userInfo = uni.getStorageSync('userInfo') || {};
				this.userInfo = userInfo;
				
				// 使用uni.request尝试获取本机真实IP
				uni.request({
					url: 'https://httpbin.org/ip',
					success: (res) => {
						if (res.data && res.data.origin) {
							this.localIp = res.data.origin.split(',')[0].trim();
						} else {
							this.localIp = '';
						}
					},
					fail: () => {
						this.localIp = '';
					}
				});
				
				// 获取局域网IP
				// 修改获取局域网IP的方法，使用plus.wifi获取当前连接的WiFi信息
				//#ifdef APP-PLUS
				try {
					// 使用提供的Android原生API获取WiFi IP
					this.localNetworkIp = this.getWifiIp();
				} catch (e) {
					console.log('获取局域网IP异常:', e);
					this.getLocalNetworkIp();
				}
				//#endif
				
				//#ifndef APP-PLUS
				// H5和其他平台尝试通过系统信息获取
				this.getLocalNetworkIp();
				//#endif
				
				// 获取网关IP（路由器IP）
				//#ifdef APP-PLUS
				try {
					this.gatewayIp = this.getGatewayIp();
				} catch (e) {
					console.log('获取网关IP异常:', e);
					this.gatewayIp = '无法获取';
				}
				//#endif
				
				// 获取宿主机IP
				//#ifdef APP-PLUS
				try {
					this.hostIp = this.getHostIp();
				} catch (e) {
					console.log('获取宿主机IP异常:', e);
					this.hostIp = '无法获取';
				}
				//#endif
				
				// 判断是否为主机
				// 新增逻辑：如果localNetworkIp为0.0.0.0，则使用网关IP并标记为主机
				if (this.localNetworkIp === '0.0.0.0') {
					this.localNetworkIp = this.gatewayIp;
					this.isHost = true;
				} else {
					// 保留原有的主机判断逻辑
					this.checkIfHost();
				}
				
				// 使用Android原生API扫描同WiFi下的设备
				//#ifdef APP-PLUS
				this.scanWifiDevices();
				//#endif
				
				// 搜索完成后更新状态
				setTimeout(() => {
					this.searching = false;
				}, 1000);
			},
			
			// 新增方法：获取局域网IP
			getLocalNetworkIp() {
				try {
					const systemInfo = uni.getSystemInfoSync();
					// 在H5平台可以通过networkInfo获取
					if (systemInfo.networkInfo && systemInfo.networkInfo.ipAddress) {
						this.localNetworkIp = systemInfo.networkInfo.ipAddress;
					} else {
						// 尝试通过其他方式获取
						this.localNetworkIp = '无法获取';
					}
				} catch (e) {
					console.log('获取系统信息失败:', e);
					this.localNetworkIp = '无法获取';
				}
			},
			
			// 添加新的获取WiFi IP函数
			getWifiIp() {
				//#ifdef APP-PLUS
				try {
					// 使用原生插件获取真实IP
					const networkPlugin = uni.requireNativePlugin('NetworkPlugin');
					return networkPlugin.getLocalIpAddress();
				} catch (e) {
					// 回退到原有方法
					const MainActivity = plus.android.runtimeMainActivity()
					const Context = plus.android.importClass('android.content.Context')
					plus.android.importClass('android.net.wifi.WifiManager')
					plus.android.importClass('android.net.wifi.WifiInfo')
					plus.android.importClass('android.net.wifi.ScanResult')
					plus.android.importClass('java.util.ArrayList')
					const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE)
					const wifiInfo = wifiManager.getConnectionInfo()
					const ipAddress = wifiInfo.getIpAddress()
					const wifiIp = ((ipAddress & 0xff) + '.' + (ipAddress>>8 & 0xff) + '.' + (ipAddress>>16 & 0xff) + '.' + (ipAddress>>24 & 0xff))
					return wifiIp
				}
				//#endif
				
				//#ifndef APP-PLUS
				return '127.0.0.1';
				//#endif
			},
			getGatewayIp() {
				try {
					const MainActivity = plus.android.runtimeMainActivity();
					const Context = plus.android.importClass("android.content.Context");
					const WifiManager = plus.android.importClass("android.net.wifi.WifiManager");
					
					const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE);
					
					// 检查WiFi是否已连接
					const wifiInfo = wifiManager.getConnectionInfo();
					if (wifiInfo.getNetworkId() === -1) {
					return 'WiFi未连接';
					}
					
					const dhcpInfo = wifiManager.getDhcpInfo();
					
					// 检查网关IP是否有效
					if (dhcpInfo.gateway === 0) {
					return '无法获取网关IP';
					}
					
					const gatewayIp = ((dhcpInfo.gateway & 0xff) + '.' + 
									(dhcpInfo.gateway >> 8 & 0xff) + '.' + 
									(dhcpInfo.gateway >> 16 & 0xff) + '.' + 
									(dhcpInfo.gateway >> 24 & 0xff));
					return gatewayIp;
				} catch (e) {
					console.error('获取网关IP失败:', e);
					return '无法获取';
				}
			},
			
			// 添加获取宿主机IP的方法
			getHostIp() {
				try {
					// 使用原生插件获取真实IP
					const networkPlugin = uni.requireNativePlugin('NetworkPlugin');
					return networkPlugin.getLocalIpAddress();
				} catch (e) {
					// 回退到原有方法
					try {
						const NetworkInterface = plus.android.importClass("java.net.NetworkInterface");
						const InetAddress = plus.android.importClass("java.net.InetAddress");
						
						// 使用正确的API获取网络接口列表
						const interfaces = NetworkInterface.getNetworkInterfaces();
						
						// 检查interfaces是否为Enumeration类型
						if (interfaces && typeof interfaces.hasMoreElements === 'function') {
							while (interfaces.hasMoreElements()) {
								const networkInterface = interfaces.nextElement();
								const addresses = networkInterface.getInetAddresses();
								
								// 同样检查addresses是否为Enumeration类型
								if (addresses && typeof addresses.hasMoreElements === 'function') {
									while (addresses.hasMoreElements()) {
										const address = addresses.nextElement();
										if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
											// 返回第一个非回环、非链路本地地址
											const ipHostAddress = address.getHostAddress();
											return ipHostAddress;
										}
									}
								}
							}
						} else {
							// 如果getNetworkInterfaces()返回的是其他类型（如Java数组或Iterable）
							// 我们尝试使用不同的方法
							const Collections = plus.android.importClass("java.util.Collections");
							const List = plus.android.importClass("java.util.List");
							
							let interfaceList = null;
							if (interfaces instanceof List) {
								interfaceList = interfaces;
							} else {
								// 尝试通过Collections.list()转换为List
								try {
									interfaceList = Collections.list(interfaces);
								} catch (e) {
									console.log("无法转换为List:", e);
								}
							}
							
							if (interfaceList) {
								for (let i = 0; i < interfaceList.size(); i++) {
									const networkInterface = interfaceList.get(i);
									const addresses = networkInterface.getInetAddresses();
									
									if (addresses && typeof addresses.hasMoreElements === 'function') {
										while (addresses.hasMoreElements()) {
											const address = addresses.nextElement();
											if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
												const ipHostAddress = address.getHostAddress();
												return ipHostAddress;
											}
										}
									} else if (addresses) {
										// 如果addresses不是Enumeration，尝试其他方式
										try {
											const addressList = Collections.list(addresses);
											for (let j = 0; j < addressList.size(); j++) {
												const address = addressList.get(j);
												if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
													const ipHostAddress = address.getHostAddress();
													return ipHostAddress;
												}
											}
										} catch (addrErr) {
											console.log("处理地址列表时出错:", addrErr);
										}
									}
								}
							}
						}
						return '无法获取';
					} catch (e) {
						console.error('获取宿主机IP失败:', e);
						return '无法获取';
					}
				}
			},
			
			// 添加判断是否为主机的方法
			checkIfHost() {
				try {
					// 如果本机IP与网关IP相同，则为主机
					if (this.localNetworkIp && this.gatewayIp && 
						this.localNetworkIp === this.gatewayIp) {
						this.isHost = true;
					} else {
						this.isHost = false;
					}
					
					// 如果没有网关IP，则通过其他方式判断
					if (!this.gatewayIp || this.gatewayIp === '无法获取') {
						// 检查本机IP是否为常见的网关地址
						const commonGatewayIps = [
							'192.168.1.1',
							'192.168.0.1',
							'10.0.0.1',
							'172.16.0.1'
						];
						
						if (this.localNetworkIp && commonGatewayIps.includes(this.localNetworkIp)) {
							this.isHost = true;
						}
					}
				} catch (e) {
					console.error('判断主机状态失败:', e);
					this.isHost = false;
				}
			},
			
			// 添加扫描WiFi设备的方法
			scanWifiDevices() {
				try {
					const MainActivity = plus.android.runtimeMainActivity();
					const Context = plus.android.importClass("android.content.Context");
					const WifiManager = plus.android.importClass("android.net.wifi.WifiManager");
					// 导入必要的类
					plus.android.importClass("java.util.List");
					
					const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE);
					
					// 启用WiFi扫描
					if (!wifiManager.isWifiEnabled()) {
						wifiManager.setWifiEnabled(true);
					}
					
					// 开始扫描WiFi设备
					wifiManager.startScan();
					
					// 获取扫描结果
					const scanResults = wifiManager.getScanResults();
					
					// 处理扫描结果
					for (let i = 0; i < scanResults.size(); i++) {
						const scanResult = scanResults.get(i);
						this.devices.push({
							name: scanResult.SSID,
							ip: "未知", // WiFi扫描结果不包含IP地址
							online: true,
							signal: scanResult.level
						});
					}
					
				} catch (e) {
					console.error('扫描WiFi设备失败:', e);
				}
			}
		}
	}
</script>

<style>
	.container {
		padding: 20px;
	}
	
	.header {
		text-align: center;
		margin-bottom: 30px;
	}
	
	.header h2 {
		margin-bottom: 20px;
		color: #333;
	}
	
	.user-info {
		margin-bottom: 15px;
		padding: 10px;
		background-color: #f0f8ff;
		border-radius: 8px;
	}
	
	.user-text, .ip-text {
		display: block;
		margin: 5px 0;
		font-size: 14px;
		color: #666;
	}
	
	.host-true {
		color: #4caf50 !important;
		font-weight: bold;
	}
	
	.host-false {
		color: #f44336 !important;
	}
	
	.search-section button {
		background-color: #007AFF;
		color: white;
		border: none;
		padding: 12px 24px;
		border-radius: 6px;
		font-size: 16px;
	}
	
	.search-section button[disabled] {
		background-color: #cccccc;
	}
	
	.device-list h3 {
		margin-bottom: 15px;
		color: #333;
		border-bottom: 1px solid #eee;
		padding-bottom: 10px;
	}
	
	.device-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 15px;
		border: 1px solid #eee;
		border-radius: 8px;
		margin-bottom: 10px;
		background-color: #fafafa;
	}
	
	.device-info {
		flex: 1;
	}
	
	.device-name {
		font-size: 16px;
		font-weight: bold;
		display: block;
		margin-bottom: 5px;
	}
	
	.device-ip {
		font-size: 14px;
		color: #666;
	}
	
	.status {
		padding: 5px 10px;
		border-radius: 12px;
		font-size: 12px;
	}
	
	.online {
		background-color: #e8f5e9;
		color: #4caf50;
	}
	
	.offline {
		background-color: #ffebee;
		color: #f44336;
	}
	
	.empty-state {
		text-align: center;
		margin-top: 50px;
		color: #999;
	}
</style>