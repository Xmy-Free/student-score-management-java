package com.wdd.studentmanager.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

/**
 * Redis 缓存配置（本地开发 / 生产）。
 *
 * <p>key 设计：{@code sm:cache:courseDetail::{id}}，统一前缀 {@code sm:cache:}，
 * 便于按业务前缀批量清理；TTL 10 分钟；禁止缓存 null。</p>
 *
 * <p>降级：Redis 不可用时通过 {@link CacheErrorHandler} 记录告警并放行，
 * 请求直接落到数据库，业务不中断。</p>
 *
 * <p>test profile 不加载本配置，改由 Caffeine 提供缓存，保证无 Redis 的机器也能 mvn test。</p>
 */
@Configuration
@Profile("!test")
public class RedisCacheConfig implements CachingConfigurer {

    private static final Logger log = LoggerFactory.getLogger(RedisCacheConfig.class);

    /** 统一缓存 key 前缀 */
    public static final String KEY_PREFIX = "sm:cache:";
    /** 缓存过期时间：10 分钟 */
    public static final Duration TTL = Duration.ofMinutes(10);

    @Bean
    public RedisCacheManager redisCacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration configuration = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(TTL)
                .disableCachingNullValues()
                .serializeKeysWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new GenericJackson2JsonRedisSerializer()))
                // Spring Cache 最终 key = computePrefix(cacheName) + 注解 key
                // => sm:cache:courseDetail::{id}
                .computePrefixWith(cacheName -> KEY_PREFIX + cacheName + "::");

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(configuration)
                .build();
    }

    @Override
    public CacheErrorHandler errorHandler() {
        return new CacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException exception, Cache cache, Object key) {
                log.warn("[缓存降级] 读取缓存失败，直接访问数据库 cache={} key={} cause={}",
                        cache.getName(), key, exception.getMessage());
            }

            @Override
            public void handleCachePutError(RuntimeException exception, Cache cache, Object key, Object value) {
                log.warn("[缓存降级] 写入缓存失败，已忽略 cache={} key={} cause={}",
                        cache.getName(), key, exception.getMessage());
            }

            @Override
            public void handleCacheEvictError(RuntimeException exception, Cache cache, Object key) {
                log.warn("[缓存降级] 清理缓存失败，已忽略 cache={} key={} cause={}",
                        cache.getName(), key, exception.getMessage());
            }

            @Override
            public void handleCacheClearError(RuntimeException exception, Cache cache) {
                log.warn("[缓存降级] 清空缓存失败，已忽略 cache={} cause={}",
                        cache.getName(), exception.getMessage());
            }
        };
    }
}
