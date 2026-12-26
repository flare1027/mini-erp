package com.minierp.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** 날짜에 의존하는 로직(근태·회의실)을 테스트에서 고정된 시각으로 검증할 수 있게 Clock을 주입한다. */
@Configuration
public class ClockConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }
}
